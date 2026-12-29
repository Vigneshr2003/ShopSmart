import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { z } from "zod";
import { OTP_POLICY } from "../config/env.js";
import { PasswordResetModel } from "../models/PasswordReset.js";
import { UserModel } from "../models/User.js";
import {
  loginSchema,
  requestSignupOtpSchema,
  resendOtpSchema,
  verifySignupOtpSchema,
} from "../modules/auth/authSchemas.js";
import {
  createUser,
  deletePendingSignup,
  findUserByEmail,
  getPendingSignup,
  savePendingSignup,
} from "../modules/auth/authStore.js";
import { toPublicUser } from "../types/auth.types.js";
import type { UserRecord } from "../types/auth.types.js";
import { sendOtpEmail, sendPasswordResetOtpEmail } from "../utils/mailer.js";
import {
  clearAuthCookie,
  resolvePortalFromRequest,
  setAuthCookie,
  signAuthToken,
} from "../utils/token.js";

const forgotPasswordRequestSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").toLowerCase(),
});

const forgotPasswordResetSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").toLowerCase(),
  otp: z.string().trim().regex(/^\d{6}$/, "Please enter the 6-digit verification code."),
  newPassword: z
    .string()
    .min(6, "New password must be at least 6 characters.")
    .max(128, "New password is too long."),
});

const BCRYPT_ROUNDS = 10;

function generateOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

function handleMailError(error: unknown, res: Response): void {
  const err = error as Error & { code?: string };
  if (err.code === "MAIL_NOT_CONFIGURED") {
    res.status(503).json({ message: err.message });
    return;
  }
  console.error("Failed to send OTP email:", error);
  res.status(502).json({
    message:
      "Unable to send verification email right now. Please check Brevo SMTP settings and try again.",
  });
}

/**
 * Step 1 of client signup: validates name/email/password, hashes password & OTP,
 * saves a temporary pending signup record, and emails the 6-digit OTP via Brevo.
 */
export async function requestSignupOtp(
  req: Request,
  res: Response,
): Promise<void> {
  const parsed = requestSignupOtpSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid signup details.",
    });
    return;
  }

  const { name, email, password } = parsed.data;

  const existing = await findUserByEmail(email);
  if (existing) {
    res.status(409).json({
      message: "An account with this email already exists. Please log in.",
    });
    return;
  }

  const existingPending = await getPendingSignup(email);
  if (
    existingPending &&
    Date.now() < new Date(existingPending.resendAvailableAt).getTime()
  ) {
    const waitSeconds = Math.ceil(
      (new Date(existingPending.resendAvailableAt).getTime() - Date.now()) /
        1000,
    );
    res.status(429).json({
      message: `Please wait ${waitSeconds}s before requesting another verification code.`,
    });
    return;
  }

  const otp = generateOtp();
  const [passwordHash, otpHash] = await Promise.all([
    bcrypt.hash(password, BCRYPT_ROUNDS),
    bcrypt.hash(otp, BCRYPT_ROUNDS),
  ]);

  const now = Date.now();
  await savePendingSignup({
    email,
    name,
    passwordHash,
    otpHash,
    expiresAt: new Date(now + OTP_POLICY.expiresInMs).toISOString(),
    resendAvailableAt: new Date(now + OTP_POLICY.resendCooldownMs).toISOString(),
    attempts: 0,
    createdAt: new Date(now).toISOString(),
  });

  try {
    await sendOtpEmail({
      to: email,
      name,
      otp,
      expiresInMinutes: Math.round(OTP_POLICY.expiresInMs / 60000),
    });
  } catch (error) {
    await deletePendingSignup(email);
    handleMailError(error, res);
    return;
  }

  res.status(200).json({
    message: `Verification code sent to ${email}.`,
    email,
    resendAfterSeconds: Math.round(OTP_POLICY.resendCooldownMs / 1000),
  });
}

/**
 * Resends a fresh 6-digit OTP for an existing pending signup after cooldown.
 */
export async function resendSignupOtp(
  req: Request,
  res: Response,
): Promise<void> {
  const parsed = resendOtpSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid email address.",
    });
    return;
  }

  const { email } = parsed.data;
  const pending = await getPendingSignup(email);

  if (!pending) {
    res.status(404).json({
      message: "No pending signup found for this email. Please start again.",
    });
    return;
  }

  const now = Date.now();
  if (now < new Date(pending.resendAvailableAt).getTime()) {
    const waitSeconds = Math.ceil(
      (new Date(pending.resendAvailableAt).getTime() - now) / 1000,
    );
    res.status(429).json({
      message: `Please wait ${waitSeconds}s before requesting a new code.`,
    });
    return;
  }

  const otp = generateOtp();
  const otpHash = await bcrypt.hash(otp, BCRYPT_ROUNDS);

  await savePendingSignup({
    ...pending,
    otpHash,
    expiresAt: new Date(now + OTP_POLICY.expiresInMs).toISOString(),
    resendAvailableAt: new Date(now + OTP_POLICY.resendCooldownMs).toISOString(),
    attempts: 0,
  });

  try {
    await sendOtpEmail({
      to: email,
      name: pending.name,
      otp,
      expiresInMinutes: Math.round(OTP_POLICY.expiresInMs / 60000),
    });
  } catch (error) {
    handleMailError(error, res);
    return;
  }

  res.status(200).json({
    message: `A new verification code has been sent to ${email}.`,
    resendAfterSeconds: Math.round(OTP_POLICY.resendCooldownMs / 1000),
  });
}

/**
 * Step 2 of client signup: verifies OTP, creates the user with role "client",
 * sets HttpOnly JWT cookie, and logs the user in automatically.
 */
export async function verifySignupOtp(
  req: Request,
  res: Response,
): Promise<void> {
  const parsed = verifySignupOtpSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid verification input.",
    });
    return;
  }

  const { email, otp } = parsed.data;
  const pending = await getPendingSignup(email);

  if (!pending) {
    res.status(404).json({
      message: "No pending verification found. Please request a new code.",
    });
    return;
  }

  if (Date.now() > new Date(pending.expiresAt).getTime()) {
    await deletePendingSignup(email);
    res.status(410).json({
      message: "Verification code has expired. Please sign up again.",
    });
    return;
  }

  if (pending.attempts >= OTP_POLICY.maxAttempts) {
    await deletePendingSignup(email);
    res.status(429).json({
      message: "Too many incorrect attempts. Please sign up again.",
    });
    return;
  }

  const isMatch = await bcrypt.compare(otp, pending.otpHash);
  if (!isMatch) {
    const nextAttempts = pending.attempts + 1;
    await savePendingSignup({ ...pending, attempts: nextAttempts });
    const remaining = OTP_POLICY.maxAttempts - nextAttempts;
    res.status(400).json({
      message:
        remaining > 0
          ? `Incorrect code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
          : "Incorrect code. Maximum attempts reached; please sign up again.",
    });
    return;
  }

  const alreadyExists = await findUserByEmail(email);
  if (alreadyExists) {
    await deletePendingSignup(email);
    res.status(409).json({
      message: "An account with this email already exists. Please log in.",
    });
    return;
  }

  const nowIso = new Date().toISOString();
  const newUser: UserRecord = {
    id: crypto.randomUUID(),
    name: pending.name,
    email: pending.email,
    passwordHash: pending.passwordHash,
    // Public signup ALWAYS assigns the "client" role — never trusts request body.
    role: "client",
    isVerified: true,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const createdUser = await createUser(newUser);
  await deletePendingSignup(email);

  const token = signAuthToken(createdUser);
  setAuthCookie(res, token, "client");

  res.status(201).json({
    message: "Account verified and created successfully.",
    user: toPublicUser(createdUser),
  });
}

/**
 * Authenticates an existing user. Optional `portal` ("client" | "admin")
 * enforces RBAC so a client account cannot sign in to the admin dashboard.
 */
export async function login(req: Request, res: Response): Promise<void> {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid login credentials.",
    });
    return;
  }

  const { email, password, portal } = parsed.data;
  const user = await findUserByEmail(email);

  if (!user) {
    res.status(401).json({ message: "Invalid email or password." });
    return;
  }

  const passwordValid = await bcrypt.compare(password, user.passwordHash);
  if (!passwordValid) {
    res.status(401).json({ message: "Invalid email or password." });
    return;
  }

  if (portal && user.role !== portal) {
    res.status(403).json({
      message:
        portal === "admin"
          ? "Admin access is required to sign in to this dashboard."
          : "Please use the admin portal to sign in with an admin account.",
    });
    return;
  }

  const token = signAuthToken(user);
  setAuthCookie(res, token, portal ?? user.role);

  res.status(200).json({
    message: "Signed in successfully.",
    user: toPublicUser(user),
  });
}

export function logout(req: Request, res: Response): void {
  const portal = resolvePortalFromRequest(req);
  clearAuthCookie(res, portal);
  res.status(200).json({ message: "Signed out successfully." });
}

export function getCurrentUser(req: Request, res: Response): void {
  if (!req.user) {
    res.status(401).json({ message: "Not authenticated." });
    return;
  }
  res.status(200).json({ user: req.user });
}

/**
 * POST /api/auth/forgot-password/request-otp
 * Sends a 6-digit password reset OTP if the account exists, returning a neutral
 * success response so account existence is never leaked.
 */
export async function requestPasswordResetOtp(
  req: Request,
  res: Response,
): Promise<void> {
  const parsed = forgotPasswordRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid email address.",
    });
    return;
  }

  const { email } = parsed.data;
  const user = await findUserByEmail(email);
  const neutralMessage =
    "If an account exists for that email, a 6-digit reset code has been sent.";
  const resendAfterSeconds = Math.round(OTP_POLICY.resendCooldownMs / 1000);

  if (!user) {
    res.status(200).json({ message: neutralMessage, resendAfterSeconds });
    return;
  }

  const existing = await PasswordResetModel.findOne({ email }).lean();
  const now = Date.now();
  if (existing && now < existing.resendAvailableAt.getTime()) {
    const waitSeconds = Math.ceil(
      (existing.resendAvailableAt.getTime() - now) / 1000,
    );
    res.status(429).json({
      message: `Please wait ${waitSeconds}s before requesting another reset code.`,
    });
    return;
  }

  const otp = generateOtp();
  const otpHash = await bcrypt.hash(otp, BCRYPT_ROUNDS);

  await PasswordResetModel.findOneAndUpdate(
    { email },
    {
      email,
      otpHash,
      expiresAt: new Date(now + OTP_POLICY.expiresInMs),
      resendAvailableAt: new Date(now + OTP_POLICY.resendCooldownMs),
      attempts: 0,
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );

  try {
    await sendPasswordResetOtpEmail({
      to: email,
      name: user.name,
      otp,
      expiresInMinutes: Math.round(OTP_POLICY.expiresInMs / 60000),
    });
  } catch (error) {
    await PasswordResetModel.deleteOne({ email });
    handleMailError(error, res);
    return;
  }

  res.status(200).json({ message: neutralMessage, resendAfterSeconds });
}

/**
 * POST /api/auth/forgot-password/reset
 * Verifies the 6-digit OTP and updates the user's password hash in MongoDB.
 */
export async function resetPasswordWithOtp(
  req: Request,
  res: Response,
): Promise<void> {
  const parsed = forgotPasswordResetSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid reset details.",
    });
    return;
  }

  const { email, otp, newPassword } = parsed.data;
  const record = await PasswordResetModel.findOne({ email });

  if (!record) {
    res.status(404).json({
      message: "No active reset request found. Please request a new code.",
    });
    return;
  }

  if (Date.now() > record.expiresAt.getTime()) {
    await PasswordResetModel.deleteOne({ email });
    res.status(410).json({
      message: "Reset code has expired. Please request a new code.",
    });
    return;
  }

  if (record.attempts >= OTP_POLICY.maxAttempts) {
    await PasswordResetModel.deleteOne({ email });
    res.status(429).json({
      message: "Too many incorrect attempts. Please request a new code.",
    });
    return;
  }

  const isMatch = await bcrypt.compare(otp, record.otpHash);
  if (!isMatch) {
    record.attempts += 1;
    await record.save();
    const remaining = OTP_POLICY.maxAttempts - record.attempts;
    res.status(400).json({
      message:
        remaining > 0
          ? `Incorrect code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
          : "Incorrect code. Maximum attempts reached; please request a new code.",
    });
    return;
  }

  const newHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  const updated = await UserModel.updateOne(
    { email },
    { $set: { passwordHash: newHash } },
  );

  await PasswordResetModel.deleteOne({ email });

  if (updated.matchedCount === 0) {
    res.status(404).json({ message: "Account not found." });
    return;
  }

  res.status(200).json({
    message: "Password reset successfully. You can now sign in with your new password.",
  });
}

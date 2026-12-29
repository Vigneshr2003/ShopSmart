import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { z } from "zod";
import { UserModel } from "../models/User.js";
import { listUsers } from "../modules/auth/authStore.js";
import { toPublicUser } from "../types/auth.types.js";

const BCRYPT_ROUNDS = 10;

const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80, "Full name must be at most 80 characters."),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z
    .string()
    .min(6, "New password must be at least 6 characters.")
    .max(128, "New password is too long."),
});

/** Admin-only user directory endpoint demonstrating RBAC protection. */
export const getUsers = async (_req: Request, res: Response): Promise<void> => {
  const users = await listUsers();
  res.status(200).json({ users: users.map(toPublicUser) });
};

/** Accessible to both authenticated clients and admins. */
export const getMyProfile = (req: Request, res: Response): void => {
  res.status(200).json({ user: req.user });
};

/** PATCH /api/users/me — update the authenticated user's profile name. */
export const updateMyProfile = async (
  req: Request,
  res: Response,
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid profile details.",
    });
    return;
  }

  const updated = await UserModel.findByIdAndUpdate(
    req.user.id,
    { $set: { name: parsed.data.name } },
    { returnDocument: "after" },
  ).lean();

  if (!updated) {
    res.status(404).json({ message: "Account not found." });
    return;
  }

  res.status(200).json({
    message: "Profile updated successfully.",
    user: toPublicUser({
      id: updated._id.toString(),
      name: updated.name,
      email: updated.email,
      passwordHash: updated.passwordHash,
      role: updated.role,
      isVerified: updated.isVerified,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    }),
  });
};

/** PATCH /api/users/me/password — verifies current password before updating. */
export const changeMyPassword = async (
  req: Request,
  res: Response,
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid password details.",
    });
    return;
  }

  const user = await UserModel.findById(req.user.id);
  if (!user) {
    res.status(404).json({ message: "Account not found." });
    return;
  }

  const matchesCurrent = await bcrypt.compare(
    parsed.data.currentPassword,
    user.passwordHash,
  );
  if (!matchesCurrent) {
    res.status(400).json({ message: "Current password is incorrect." });
    return;
  }

  if (parsed.data.currentPassword === parsed.data.newPassword) {
    res.status(400).json({
      message: "New password must be different from your current password.",
    });
    return;
  }

  user.passwordHash = await bcrypt.hash(parsed.data.newPassword, BCRYPT_ROUNDS);
  await user.save();

  res.status(200).json({ message: "Password updated successfully." });
};

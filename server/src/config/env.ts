import dotenv from "dotenv";

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";

function parseOrigins(): string[] {
  const defaults = ["http://localhost:5173", "http://localhost:5174"];
  const configured = [process.env.CLIENT_URL, process.env.ADMIN_URL].filter(
    (value): value is string => Boolean(value && value.trim()),
  );
  return Array.from(new Set([...configured, ...(isProduction ? [] : defaults)]));
}

const jwtSecret = process.env.JWT_SECRET?.trim();
if (isProduction && !jwtSecret) {
  throw new Error("JWT_SECRET must be set in production.");
}

export const ENV = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV ?? "development",
  isProduction,
  mongoUri: process.env.MONGO_URI?.trim() || "",
  allowedOrigins: parseOrigins(),
  jwtSecret: jwtSecret || "shopsmart_dev_only_secret_change_in_env",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || "7d",
  brevo: {
    host: process.env.BREVO_SMTP_HOST?.trim() || "smtp-relay.brevo.com",
    port: Number(process.env.BREVO_SMTP_PORT) || 587,
    user: process.env.BREVO_SMTP_USER?.trim() || "",
    pass: process.env.BREVO_SMTP_PASS?.trim() || "",
    fromEmail: process.env.EMAIL_FROM?.trim() || "",
    fromName: process.env.EMAIL_FROM_NAME?.trim() || "ShopSmart",
  },
} as const;

export const AUTH_COOKIE_NAME = "shopsmart_token";

export const OTP_POLICY = {
  expiresInMs: 10 * 60 * 1000, // 10 minutes
  resendCooldownMs: 60 * 1000, // 60 seconds
  maxAttempts: 5,
} as const;

export function getMissingBrevoKeys(): string[] {
  const missing: string[] = [];
  if (!ENV.brevo.user) missing.push("BREVO_SMTP_USER");
  if (!ENV.brevo.pass) missing.push("BREVO_SMTP_PASS");
  if (!ENV.brevo.fromEmail) missing.push("EMAIL_FROM");
  return missing;
}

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

const razorpayKeyId = process.env.RAZORPAY_KEY_ID?.trim() || "";
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
const razorpayWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || "";
const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || "";
const geminiModel = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

export const ENV = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV ?? "development",
  isProduction,
  mongoUri: process.env.MONGO_URI?.trim() || "",
  allowedOrigins: parseOrigins(),
  jwtSecret: jwtSecret || "shopsmart_dev_only_secret_change_in_env",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || "7d",
  brevo: {
    apiKey: process.env.BREVO_API_KEY?.trim() || "",
    host: process.env.BREVO_SMTP_HOST?.trim() || "smtp-relay.brevo.com",
    port: Number(process.env.BREVO_SMTP_PORT) || 587,
    user: process.env.BREVO_SMTP_USER?.trim() || "",
    pass: process.env.BREVO_SMTP_PASS?.trim() || "",
    fromEmail: process.env.EMAIL_FROM?.trim() || "",
    fromName: process.env.EMAIL_FROM_NAME?.trim() || "ShopSmart",
  },
  razorpay: {
    keyId: razorpayKeyId,
    keySecret: razorpayKeySecret,
    webhookSecret: razorpayWebhookSecret,
  },
  gemini: {
    apiKey: geminiApiKey,
    model: geminiModel,
  },
} as const;

export const CLIENT_AUTH_COOKIE_NAME = "shopsmart_client_token";
export const ADMIN_AUTH_COOKIE_NAME = "shopsmart_admin_token";
export const AUTH_COOKIE_NAME = CLIENT_AUTH_COOKIE_NAME;

export const OTP_POLICY = {
  expiresInMs: 10 * 60 * 1000, // 10 minutes
  resendCooldownMs: 60 * 1000, // 60 seconds
  maxAttempts: 5,
} as const;

export const ORDER_PRICING = {
  freeDeliveryThreshold: 999,
  deliveryFee: 49,
  currency: "INR",
} as const;

export const RESERVATION_POLICY = {
  ttlMs: 15 * 60 * 1000, // 15 minutes for unpaid Razorpay reservations
  sweepIntervalMs: 60 * 1000, // Check every 60 seconds
} as const;

export function getMissingBrevoKeys(): string[] {
  const missing: string[] = [];
  if (!ENV.brevo.fromEmail) {
    missing.push("EMAIL_FROM");
  }
  const hasApiKey = Boolean(ENV.brevo.apiKey);
  const hasSmtp = Boolean(ENV.brevo.user && ENV.brevo.pass);
  if (!hasApiKey && !hasSmtp) {
    if (!ENV.brevo.user) missing.push("BREVO_SMTP_USER");
    if (!ENV.brevo.pass) missing.push("BREVO_SMTP_PASS");
  }
  return missing;
}

/**
 * Checks whether Razorpay Test Mode is safely configured.
 * Strictly blocks Live Mode keys (rzp_live_*) so real charges can never happen.
 */
export function getRazorpayConfigStatus(): {
  enabled: boolean;
  reason: string | null;
} {
  if (!ENV.razorpay.keyId || !ENV.razorpay.keySecret) {
    return {
      enabled: false,
      reason:
        "Razorpay Test Mode keys (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured on the server. Cash on Delivery remains available.",
    };
  }
  if (ENV.razorpay.keyId.startsWith("rzp_live_")) {
    return {
      enabled: false,
      reason:
        "Razorpay Live Mode keys are blocked. Configure Test Mode keys (rzp_test_*) to enable online payments.",
    };
  }
  if (!ENV.razorpay.keyId.startsWith("rzp_test_")) {
    return {
      enabled: false,
      reason:
        "Invalid Razorpay key format. Expected a Test Mode key starting with rzp_test_.",
    };
  }
  return { enabled: true, reason: null };
}

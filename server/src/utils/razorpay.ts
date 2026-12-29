import crypto from "node:crypto";
import Razorpay from "razorpay";
import { ENV, getRazorpayConfigStatus } from "../config/env.js";

let cachedClient: Razorpay | null = null;

export function getRazorpayClient(): Razorpay {
  const status = getRazorpayConfigStatus();
  if (!status.enabled) {
    const err = new Error(status.reason ?? "Razorpay Test Mode is not configured.");
    (err as Error & { code?: string }).code = "RAZORPAY_NOT_CONFIGURED";
    throw err;
  }

  if (!cachedClient) {
    cachedClient = new Razorpay({
      key_id: ENV.razorpay.keyId,
      key_secret: ENV.razorpay.keySecret,
    });
  }

  return cachedClient;
}

function timingSafeHexEqual(expected: string, received: string): boolean {
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received, "utf8");
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

/**
 * Verifies Razorpay Standard Checkout signature using HMAC-SHA256.
 * Never logs or exposes the secret key.
 */
export function verifyRazorpayCheckoutSignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  signature: string;
}): boolean {
  if (!ENV.razorpay.keySecret) {
    return false;
  }
  const payload = `${params.razorpayOrderId}|${params.razorpayPaymentId}`;
  const expected = crypto
    .createHmac("sha256", ENV.razorpay.keySecret)
    .update(payload)
    .digest("hex");
  return timingSafeHexEqual(expected, params.signature);
}

/**
 * Verifies Razorpay webhook signature on the exact raw JSON request body.
 */
export function verifyRazorpayWebhookSignature(
  rawBody: Buffer,
  signature: string,
): boolean {
  if (!ENV.razorpay.webhookSecret || !signature) {
    return false;
  }
  const expected = crypto
    .createHmac("sha256", ENV.razorpay.webhookSecret)
    .update(rawBody)
    .digest("hex");
  return timingSafeHexEqual(expected, signature);
}

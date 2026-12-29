import type { Request, Response } from "express";
import { ENV } from "../config/env.js";
import { OrderModel } from "../models/Order.js";
import { PaymentEventModel } from "../models/Payment.js";
import {
  confirmPaidRazorpayOrder,
  releaseUnpaidOrderReservation,
} from "../modules/orders/orderService.js";
import { verifyRazorpayWebhookSignature } from "../utils/razorpay.js";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        currency?: string;
        status?: string;
        error_description?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
        amount?: number;
        currency?: string;
        status?: string;
      };
    };
  };
}

/**
 * POST /api/payments/razorpay/webhook
 * Must be mounted with express.raw({ type: "application/json" }) BEFORE express.json().
 * Verifies X-Razorpay-Signature, deduplicates via PaymentEvent, and updates orders idempotently.
 */
export async function handleRazorpayWebhook(
  req: Request,
  res: Response,
): Promise<void> {
  if (!ENV.razorpay.webhookSecret) {
    res.status(503).json({
      message: "RAZORPAY_WEBHOOK_SECRET is not configured on the server.",
    });
    return;
  }

  const signature = req.header("x-razorpay-signature") ?? "";
  const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from([]);

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    res.status(400).json({ message: "Invalid webhook signature." });
    return;
  }

  let body: RazorpayWebhookPayload;
  try {
    body = JSON.parse(rawBody.toString("utf8")) as RazorpayWebhookPayload;
  } catch {
    res.status(400).json({ message: "Invalid JSON payload." });
    return;
  }

  const eventType = body.event ?? "unknown";
  const paymentEntity = body.payload?.payment?.entity;
  const orderEntity = body.payload?.order?.entity;
  const razorpayOrderId = paymentEntity?.order_id ?? orderEntity?.id ?? null;
  const razorpayPaymentId = paymentEntity?.id ?? null;

  const eventId =
    req.header("x-razorpay-event-id")?.trim() ||
    `${eventType}:${razorpayOrderId ?? "na"}:${razorpayPaymentId ?? "na"}`;

  // Strict webhook idempotency via unique eventId index.
  try {
    await PaymentEventModel.create({
      eventId,
      eventType,
      razorpayOrderId,
      razorpayPaymentId,
    });
  } catch {
    res.status(200).json({ received: true, duplicate: true });
    return;
  }

  if (!razorpayOrderId) {
    res.status(200).json({ received: true, ignored: true });
    return;
  }

  const order = await OrderModel.findOne({ razorpayOrderId });
  if (!order) {
    res.status(200).json({ received: true, ignored: true });
    return;
  }

  if (
    (eventType === "payment.captured" || eventType === "order.paid") &&
    razorpayPaymentId
  ) {
    const amountMatches =
      Number(paymentEntity?.amount ?? orderEntity?.amount) ===
      order.totalAmount * 100;
    const currencyMatches =
      (paymentEntity?.currency ?? orderEntity?.currency) === "INR";

    if (amountMatches && currencyMatches) {
      await confirmPaidRazorpayOrder({
        orderId: order._id,
        razorpayOrderId,
        razorpayPaymentId,
        signatureVerified: true,
        source: "webhook",
        rawStatus: paymentEntity?.status ?? orderEntity?.status ?? "captured",
      });
    } else {
      console.warn(
        `[ShopSmart] Webhook amount/currency mismatch for ${order.orderNumber}`,
      );
    }
  } else if (eventType === "payment.failed") {
    await releaseUnpaidOrderReservation({
      orderId: order._id,
      reason:
        paymentEntity?.error_description ?? "Payment failed via Razorpay.",
      source: "webhook",
      paymentStatus: "failed",
      razorpayPaymentId,
    });
  }

  res.status(200).json({ received: true });
}

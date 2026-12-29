import crypto from "node:crypto";
import mongoose from "mongoose";
import { ORDER_PRICING } from "../../config/env.js";
import { OrderModel } from "../../models/Order.js";
import type { IOrder } from "../../models/Order.js";
import { PaymentModel } from "../../models/Payment.js";
import { ProductModel } from "../../models/Product.js";
import { UserModel } from "../../models/User.js";
import { loadUserCart } from "../cart/cartService.js";
import type { OrderItemSnapshot } from "../../types/order.types.js";
import { sendOrderConfirmationEmail } from "../../utils/mailer.js";

/**
 * Computes delivery charge purely on the backend from discounted subtotal:
 * ₹49 under ₹999, FREE for orders ₹999 or above.
 */
export function computeDeliveryFee(discountedSubtotal: number): number {
  if (discountedSubtotal <= 0) {
    return 0;
  }
  return discountedSubtotal >= ORDER_PRICING.freeDeliveryThreshold
    ? 0
    : ORDER_PRICING.deliveryFee;
}

/** Generates a human-friendly unique order reference like SS-20261229-A1B2C3. */
export function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `SS-${y}${m}${d}-${suffix}`;
}

export interface ReserveStockResult {
  ok: boolean;
  failedTitle?: string;
  failedReason?: string;
  reserved: { productId: string; variantId: string; quantity: number }[];
}

/**
 * Atomically reserves (decrements) variant stock across all items using
 * conditional $gte updates (safe on standalone MongoDB AND replica sets).
 * Rolls back every already-decremented variant immediately if any item fails.
 */
export async function reserveVariantStock(
  items: readonly OrderItemSnapshot[],
): Promise<ReserveStockResult> {
  const reserved: { productId: string; variantId: string; quantity: number }[] = [];

  for (const item of items) {
    const updated = await ProductModel.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(item.productId),
        isActive: true,
        variants: {
          $elemMatch: {
            id: item.variantId,
            stock: { $gte: item.quantity },
          },
        },
      },
      {
        $inc: {
          "variants.$.stock": -item.quantity,
          stock: -item.quantity,
        },
      },
      { returnDocument: "after" },
    );

    if (!updated) {
      // Compensating rollback for anything already decremented in this attempt.
      await restoreVariantStock(reserved);
      return {
        ok: false,
        failedTitle: item.title,
        failedReason: `Insufficient stock for ${item.title}${
          item.color || item.size
            ? ` (${[item.color, item.size].filter(Boolean).join(" / ")})`
            : ""
        }.`,
        reserved: [],
      };
    }

    reserved.push({
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
    });
  }

  return { ok: true, reserved };
}

/** Restores reserved variant stock back to MongoDB (used for rollbacks, failures, cancellations). */
export async function restoreVariantStock(
  items: readonly { productId: string; variantId: string; quantity: number }[],
): Promise<void> {
  for (const item of items) {
    await ProductModel.updateOne(
      {
        _id: new mongoose.Types.ObjectId(item.productId),
        "variants.id": item.variantId,
      },
      {
        $inc: {
          "variants.$.stock": item.quantity,
          stock: item.quantity,
        },
      },
    );
  }
}

/**
 * Removes ONLY the purchased (productId, variantId) entries from the user's cart
 * after an order is confirmed/placed. Uses atomic cartClearedAt guard.
 */
export async function clearPurchasedCartItemsOnce(
  order: IOrder & { _id: mongoose.Types.ObjectId },
): Promise<void> {
  const claimed = await OrderModel.findOneAndUpdate(
    { _id: order._id, cartClearedAt: null },
    { $set: { cartClearedAt: new Date() } },
  );
  if (!claimed) {
    return;
  }

  for (const item of order.items) {
    await UserModel.updateOne(
      { _id: order.user },
      {
        $pull: {
          cart: {
            product: new mongoose.Types.ObjectId(item.productId),
            variantId: item.variantId,
          },
        },
      },
    );
  }
}

/**
 * Sends the order confirmation email strictly once per order using an atomic
 * DB claim (`confirmationEmailSentAt: null`). SMTP errors never fail the order
 * and reset the claim flag so a later retry/reconciliation can send it.
 */
export async function sendOrderConfirmationEmailOnce(
  orderId: mongoose.Types.ObjectId | string,
): Promise<void> {
  const claimed = await OrderModel.findOneAndUpdate(
    { _id: orderId, confirmationEmailSentAt: null },
    { $set: { confirmationEmailSentAt: new Date() } },
    { returnDocument: "after" },
  ).lean();

  if (!claimed) {
    return;
  }

  try {
    const user = await UserModel.findById(claimed.user, {
      email: 1,
      name: 1,
    }).lean();
    if (!user) {
      return;
    }

    await sendOrderConfirmationEmail({
      to: user.email,
      name: user.name,
      orderNumber: claimed.orderNumber,
      paymentMethod: claimed.paymentMethod,
      paymentStatus: claimed.paymentStatus,
      items: claimed.items,
      subtotal: claimed.subtotal,
      deliveryFee: claimed.deliveryFee,
      totalAmount: claimed.totalAmount,
      shippingAddress: claimed.shippingAddress,
    });
  } catch (err) {
    // Allow future retry if Brevo SMTP was temporarily unavailable/unconfigured.
    await OrderModel.updateOne(
      { _id: claimed._id },
      { $set: { confirmationEmailSentAt: null } },
    );
    console.error(
      `[ShopSmart] Confirmation email failed for ${claimed.orderNumber}:`,
      err instanceof Error ? err.message : "Unknown SMTP error",
    );
  }
}

/**
 * Idempotently confirms a paid Razorpay order (shared by /verify, webhook, and /reconcile).
 */
export async function confirmPaidRazorpayOrder(params: {
  orderId: mongoose.Types.ObjectId | string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  signatureVerified: boolean;
  source: "checkout_verify" | "webhook" | "reconcile";
  rawStatus?: string | null;
}): Promise<(IOrder & { _id: mongoose.Types.ObjectId }) | null> {
  const now = new Date();

  const confirmed = await OrderModel.findOneAndUpdate(
    {
      _id: params.orderId,
      paymentStatus: { $ne: "paid" },
    },
    {
      $set: {
        paymentStatus: "paid",
        orderStatus: "Confirmed",
        razorpayPaymentId: params.razorpayPaymentId,
        reservationExpiresAt: null,
        paidAt: now,
        cancellationReason: null,
        cancelledAt: null,
      },
    },
    { returnDocument: "after" },
  );

  if (!confirmed) {
    // Already paid — idempotent return!
    return OrderModel.findById(params.orderId);
  }

  // Edge case: if an order had previously expired and released stock right before
  // a late webhook capture arrived, re-attempt reservation to keep inventory honest.
  if (confirmed.stockReleased) {
    const rereserve = await reserveVariantStock(confirmed.items);
    if (rereserve.ok) {
      confirmed.stockReleased = false;
      confirmed.stockReserved = true;
      await confirmed.save();
    } else {
      console.warn(
        `[ShopSmart] Late payment captured after stock release for ${confirmed.orderNumber}: ${rereserve.failedReason}`,
      );
    }
  }

  await PaymentModel.create({
    order: confirmed._id,
    orderNumber: confirmed.orderNumber,
    user: confirmed.user,
    method: "RAZORPAY",
    status: "paid",
    amount: confirmed.totalAmount,
    amountPaise: confirmed.totalAmount * 100,
    currency: "INR",
    razorpayOrderId: params.razorpayOrderId,
    razorpayPaymentId: params.razorpayPaymentId,
    signatureVerified: params.signatureVerified,
    source: params.source,
    rawStatus: params.rawStatus ?? "captured",
    verifiedAt: now,
  });

  await clearPurchasedCartItemsOnce(confirmed);
  void sendOrderConfirmationEmailOnce(confirmed._id);

  return confirmed;
}

/**
 * Atomically fails/cancels an unpaid order and restores reserved stock EXACTLY ONCE.
 */
export async function releaseUnpaidOrderReservation(params: {
  orderId: mongoose.Types.ObjectId | string;
  reason: string;
  source: "checkout_verify" | "client_fail" | "webhook" | "expired" | "reconcile";
  paymentStatus: "failed" | "cancelled";
  razorpayPaymentId?: string | null;
}): Promise<(IOrder & { _id: mongoose.Types.ObjectId }) | null> {
  const now = new Date();

  const updated = await OrderModel.findOneAndUpdate(
    {
      _id: params.orderId,
      paymentStatus: { $ne: "paid" },
      stockReserved: true,
      stockReleased: false,
    },
    {
      $set: {
        stockReleased: true,
        paymentStatus: params.paymentStatus,
        orderStatus: "Cancelled",
        reservationExpiresAt: null,
        cancelledAt: now,
        cancellationReason: params.reason,
        ...(params.razorpayPaymentId
          ? { razorpayPaymentId: params.razorpayPaymentId }
          : {}),
      },
    },
    { returnDocument: "after" },
  );

  if (!updated) {
    return OrderModel.findById(params.orderId);
  }

  await restoreVariantStock(updated.items);

  await PaymentModel.create({
    order: updated._id,
    orderNumber: updated.orderNumber,
    user: updated.user,
    method: updated.paymentMethod,
    status: params.paymentStatus,
    amount: updated.totalAmount,
    amountPaise: updated.totalAmount * 100,
    currency: "INR",
    razorpayOrderId: updated.razorpayOrderId,
    razorpayPaymentId: params.razorpayPaymentId ?? updated.razorpayPaymentId,
    signatureVerified: params.source === "webhook",
    source: params.source,
    failureReason: params.reason,
    rawStatus: params.paymentStatus,
    verifiedAt: now,
  });

  return updated;
}

/**
 * Sweeps expired unpaid Razorpay reservations and safely restores their stock.
 * Called periodically by the server and before new checkouts to avoid locked inventory.
 */
export async function sweepExpiredReservations(): Promise<number> {
  const now = new Date();
  const expired = await OrderModel.find(
    {
      paymentMethod: "RAZORPAY",
      paymentStatus: "pending",
      stockReserved: true,
      stockReleased: false,
      reservationExpiresAt: { $lte: now },
    },
    { _id: 1 },
  )
    .limit(50)
    .lean();

  let releasedCount = 0;
  for (const doc of expired) {
    const res = await releaseUnpaidOrderReservation({
      orderId: doc._id,
      reason: "Payment reservation expired before payment confirmation.",
      source: "expired",
      paymentStatus: "cancelled",
    });
    if (res?.stockReleased) {
      releasedCount += 1;
    }
  }

  return releasedCount;
}

/** Loads & validates a user's live cart snapshot with computed INR pricing & shipping. */
export async function buildVerifiedCheckoutSnapshot(userId: string) {
  await sweepExpiredReservations();
  const cart = await loadUserCart(userId);
  const deliveryFee = computeDeliveryFee(cart.subtotal);
  const totalAmount = cart.subtotal + deliveryFee;

  const items: OrderItemSnapshot[] = cart.items.map((item) => ({
    productId: item.productId,
    variantId: item.variantId,
    variantSku: item.variantSku,
    productSlug: item.productSlug,
    title: item.title,
    brand: item.brand,
    image: item.image,
    color: item.color,
    size: item.size,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    listPrice: item.listPrice,
    discountPercentage: item.discountPercentage,
    lineTotal: item.lineTotal,
  }));

  return {
    cart,
    items,
    listSubtotal: cart.listSubtotal,
    subtotal: cart.subtotal,
    totalDiscount: cart.totalDiscount,
    deliveryFee,
    totalAmount,
  };
}

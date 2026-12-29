import mongoose from "mongoose";
import type { Request, Response } from "express";
import { z } from "zod";
import {
  ENV,
  ORDER_PRICING,
  RESERVATION_POLICY,
  getRazorpayConfigStatus,
} from "../config/env.js";
import { AddressModel } from "../models/Address.js";
import { OrderModel, toOrderDTO } from "../models/Order.js";
import { PaymentModel } from "../models/Payment.js";
import {
  buildVerifiedCheckoutSnapshot,
  clearPurchasedCartItemsOnce,
  confirmPaidRazorpayOrder,
  generateOrderNumber,
  releaseUnpaidOrderReservation,
  reserveVariantStock,
  restoreVariantStock,
  sendOrderConfirmationEmailOnce,
} from "../modules/orders/orderService.js";
import type { CheckoutQuoteDTO } from "../types/order.types.js";
import {
  getRazorpayClient,
  verifyRazorpayCheckoutSignature,
} from "../utils/razorpay.js";

const createOrderRequestSchema = z.object({
  addressId: z.string().trim().min(1, "Please select a delivery address."),
  clientRequestId: z
    .string()
    .trim()
    .min(8, "Invalid checkout request key.")
    .max(100),
});

const verifyRazorpaySchema = z.object({
  orderId: z.string().trim().min(1),
  razorpay_order_id: z.string().trim().min(1),
  razorpay_payment_id: z.string().trim().min(1),
  razorpay_signature: z.string().trim().min(1),
});

const failRazorpaySchema = z.object({
  orderId: z.string().trim().min(1),
  razorpay_payment_id: z.string().trim().optional(),
  reason: z.string().trim().max(300).optional(),
});

/** GET /api/orders/checkout-quote — authoritative backend totals + Razorpay availability. */
export async function getCheckoutQuote(
  req: Request,
  res: Response,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const snapshot = await buildVerifiedCheckoutSnapshot(req.user.id);
  const razorpayStatus = getRazorpayConfigStatus();

  const quote: CheckoutQuoteDTO = {
    itemCount: snapshot.cart.itemCount,
    listSubtotal: snapshot.listSubtotal,
    subtotal: snapshot.subtotal,
    totalDiscount: snapshot.totalDiscount,
    deliveryFee: snapshot.deliveryFee,
    freeDeliveryThreshold: ORDER_PRICING.freeDeliveryThreshold,
    totalAmount: snapshot.totalAmount,
    currency: "INR",
    razorpayEnabled: razorpayStatus.enabled,
    razorpayReason: razorpayStatus.reason,
    razorpayKeyId: razorpayStatus.enabled ? ENV.razorpay.keyId : null,
    hasStockIssues: snapshot.cart.hasStockIssues,
  };

  res.status(200).json({ quote, items: snapshot.cart.items });
}

/** POST /api/orders/cod — idempotent Cash on Delivery order placement. */
export async function createCodOrder(
  req: Request,
  res: Response,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const parsed = createOrderRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid checkout details.",
    });
    return;
  }

  const { addressId, clientRequestId } = parsed.data;
  if (!mongoose.isValidObjectId(addressId)) {
    res.status(400).json({ message: "Invalid delivery address ID." });
    return;
  }

  // Idempotency check: prevent duplicate COD orders on double click or retry.
  const existing = await OrderModel.findOne({
    user: req.user.id,
    clientRequestId,
  });
  if (existing) {
    res.status(200).json({
      message: "Order already placed.",
      order: toOrderDTO(existing),
      duplicate: true,
    });
    return;
  }

  const address = await AddressModel.findOne({
    _id: addressId,
    user: req.user.id,
  }).lean();
  if (!address) {
    res.status(404).json({ message: "Selected delivery address not found." });
    return;
  }

  const snapshot = await buildVerifiedCheckoutSnapshot(req.user.id);
  if (snapshot.items.length === 0) {
    res.status(400).json({ message: "Your shopping bag is empty." });
    return;
  }
  if (snapshot.cart.hasStockIssues) {
    res.status(409).json({
      message:
        "One or more items in your bag are out of stock or exceed available quantity. Please update your bag.",
    });
    return;
  }

  // Atomically reserve/deduct variant stock before creating order.
  const stockResult = await reserveVariantStock(snapshot.items);
  if (!stockResult.ok) {
    res.status(409).json({
      message: stockResult.failedReason ?? "Insufficient stock for selected items.",
    });
    return;
  }

  let createdOrder;
  try {
    createdOrder = await OrderModel.create({
      orderNumber: generateOrderNumber(),
      user: new mongoose.Types.ObjectId(req.user.id),
      clientRequestId,
      items: snapshot.items,
      itemCount: snapshot.cart.itemCount,
      shippingAddress: {
        fullName: address.fullName,
        mobileNumber: address.mobileNumber,
        pinCode: address.pinCode,
        houseNumber: address.houseNumber,
        street: address.street,
        city: address.city,
        state: address.state,
        addressType: address.addressType,
      },
      paymentMethod: "COD",
      paymentStatus: "pending",
      orderStatus: "Placed",
      listSubtotal: snapshot.listSubtotal,
      subtotal: snapshot.subtotal,
      totalDiscount: snapshot.totalDiscount,
      deliveryFee: snapshot.deliveryFee,
      totalAmount: snapshot.totalAmount,
      currency: "INR",
      stockReserved: true,
      stockReleased: false,
      reservationExpiresAt: null,
    });
  } catch (err) {
    await restoreVariantStock(stockResult.reserved);
    // Handle concurrent duplicate race cleanly via unique index on (user, clientRequestId).
    const dup = await OrderModel.findOne({ user: req.user.id, clientRequestId });
    if (dup) {
      res.status(200).json({
        message: "Order already placed.",
        order: toOrderDTO(dup),
        duplicate: true,
      });
      return;
    }
    throw err;
  }

  await PaymentModel.create({
    order: createdOrder._id,
    orderNumber: createdOrder.orderNumber,
    user: createdOrder.user,
    method: "COD",
    status: "pending",
    amount: createdOrder.totalAmount,
    amountPaise: createdOrder.totalAmount * 100,
    currency: "INR",
    razorpayOrderId: null,
    razorpayPaymentId: null,
    signatureVerified: false,
    source: "cod",
    rawStatus: "cod_pending",
  });

  await clearPurchasedCartItemsOnce(createdOrder);
  void sendOrderConfirmationEmailOnce(createdOrder._id);

  res.status(201).json({
    message: "Order placed successfully with Cash on Delivery.",
    order: toOrderDTO(createdOrder),
  });
}

/**
 * POST /api/orders/razorpay/create — creates a Razorpay Test Mode order and
 * reserves variant stock for 15 minutes until payment capture or expiration.
 */
export async function createRazorpayOrder(
  req: Request,
  res: Response,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const configStatus = getRazorpayConfigStatus();
  if (!configStatus.enabled) {
    res.status(503).json({
      message: configStatus.reason ?? "Razorpay Test Mode is not configured.",
    });
    return;
  }

  const parsed = createOrderRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid checkout details.",
    });
    return;
  }

  const { addressId, clientRequestId } = parsed.data;
  if (!mongoose.isValidObjectId(addressId)) {
    res.status(400).json({ message: "Invalid delivery address ID." });
    return;
  }

  // Idempotency: return existing pending order if same request key retried.
  const existing = await OrderModel.findOne({
    user: req.user.id,
    clientRequestId,
  });
  if (existing && existing.razorpayOrderId) {
    res.status(200).json({
      message: "Resuming existing payment order.",
      order: toOrderDTO(existing),
      razorpay: {
        keyId: ENV.razorpay.keyId,
        orderId: existing.razorpayOrderId,
        amountPaise: existing.totalAmount * 100,
        currency: "INR",
      },
      duplicate: true,
    });
    return;
  }

  const address = await AddressModel.findOne({
    _id: addressId,
    user: req.user.id,
  }).lean();
  if (!address) {
    res.status(404).json({ message: "Selected delivery address not found." });
    return;
  }

  const snapshot = await buildVerifiedCheckoutSnapshot(req.user.id);
  if (snapshot.items.length === 0) {
    res.status(400).json({ message: "Your shopping bag is empty." });
    return;
  }
  if (snapshot.cart.hasStockIssues) {
    res.status(409).json({
      message:
        "One or more items in your bag are out of stock or exceed available quantity. Please update your bag.",
    });
    return;
  }

  const amountPaise = snapshot.totalAmount * 100;
  if (amountPaise < 100) {
    res.status(400).json({
      message: "Online payment total must be at least ₹1.",
    });
    return;
  }

  // Reserve stock first so concurrent shoppers cannot oversell during checkout.
  const stockResult = await reserveVariantStock(snapshot.items);
  if (!stockResult.ok) {
    res.status(409).json({
      message: stockResult.failedReason ?? "Insufficient stock for selected items.",
    });
    return;
  }

  const orderNumber = generateOrderNumber();
  const razorpay = getRazorpayClient();

  let rzpOrder: { id: string; amount: number | string; currency: string };
  try {
    rzpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: orderNumber,
      notes: {
        orderNumber,
        userId: req.user.id,
      },
    });
  } catch (err) {
    await restoreVariantStock(stockResult.reserved);
    console.error(
      "[ShopSmart] Razorpay order creation failed:",
      err instanceof Error ? err.message : "Unknown error",
    );
    res.status(502).json({
      message: "Unable to initiate Razorpay payment. Please try again or choose Cash on Delivery.",
    });
    return;
  }

  const expiresAt = new Date(Date.now() + RESERVATION_POLICY.ttlMs);

  let createdOrder;
  try {
    createdOrder = await OrderModel.create({
      orderNumber,
      user: new mongoose.Types.ObjectId(req.user.id),
      clientRequestId,
      items: snapshot.items,
      itemCount: snapshot.cart.itemCount,
      shippingAddress: {
        fullName: address.fullName,
        mobileNumber: address.mobileNumber,
        pinCode: address.pinCode,
        houseNumber: address.houseNumber,
        street: address.street,
        city: address.city,
        state: address.state,
        addressType: address.addressType,
      },
      paymentMethod: "RAZORPAY",
      paymentStatus: "pending",
      orderStatus: "Placed",
      listSubtotal: snapshot.listSubtotal,
      subtotal: snapshot.subtotal,
      totalDiscount: snapshot.totalDiscount,
      deliveryFee: snapshot.deliveryFee,
      totalAmount: snapshot.totalAmount,
      currency: "INR",
      razorpayOrderId: rzpOrder.id,
      razorpayPaymentId: null,
      stockReserved: true,
      stockReleased: false,
      reservationExpiresAt: expiresAt,
    });
  } catch (err) {
    await restoreVariantStock(stockResult.reserved);
    throw err;
  }

  await PaymentModel.create({
    order: createdOrder._id,
    orderNumber: createdOrder.orderNumber,
    user: createdOrder.user,
    method: "RAZORPAY",
    status: "pending",
    amount: createdOrder.totalAmount,
    amountPaise,
    currency: "INR",
    razorpayOrderId: rzpOrder.id,
    razorpayPaymentId: null,
    signatureVerified: false,
    source: "checkout_verify",
    rawStatus: "created",
  });

  res.status(201).json({
    message: "Razorpay order created. Complete payment to confirm your order.",
    order: toOrderDTO(createdOrder),
    razorpay: {
      keyId: ENV.razorpay.keyId,
      orderId: rzpOrder.id,
      amountPaise,
      currency: "INR",
    },
  });
}

/**
 * POST /api/orders/razorpay/verify — verifies HMAC signature AND fetches the
 * live payment from Razorpay API to confirm captured status, amount, currency,
 * and order association before confirming the order.
 */
export async function verifyRazorpayPayment(
  req: Request,
  res: Response,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const parsed = verifyRazorpaySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Incomplete payment verification payload." });
    return;
  }

  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    parsed.data;

  if (!mongoose.isValidObjectId(orderId)) {
    res.status(400).json({ message: "Invalid order ID." });
    return;
  }

  const order = await OrderModel.findOne({ _id: orderId, user: req.user.id });
  if (!order) {
    res.status(404).json({ message: "Order not found." });
    return;
  }

  if (order.paymentStatus === "paid") {
    res.status(200).json({
      message: "Payment already verified and confirmed.",
      order: toOrderDTO(order),
    });
    return;
  }

  if (order.razorpayOrderId !== razorpay_order_id) {
    res.status(400).json({
      message: "Payment order reference does not match this order.",
    });
    return;
  }

  const signatureValid = verifyRazorpayCheckoutSignature({
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });
  if (!signatureValid) {
    res.status(400).json({
      message: "Payment signature verification failed.",
    });
    return;
  }

  // Never trust client callback alone — confirm live payment state from Razorpay API.
  const razorpay = getRazorpayClient();
  let payment;
  try {
    payment = await razorpay.payments.fetch(razorpay_payment_id);
  } catch (err) {
    console.error(
      "[ShopSmart] Razorpay payment fetch failed:",
      err instanceof Error ? err.message : "Unknown error",
    );
    res.status(502).json({
      message:
        "Could not verify payment with Razorpay right now. You can retry verification from My Orders.",
    });
    return;
  }

  const expectedPaise = order.totalAmount * 100;
  if (
    payment.order_id !== order.razorpayOrderId ||
    payment.currency !== "INR" ||
    Number(payment.amount) !== expectedPaise
  ) {
    await releaseUnpaidOrderReservation({
      orderId: order._id,
      reason: "Payment amount, currency, or order reference mismatch.",
      source: "checkout_verify",
      paymentStatus: "failed",
      razorpayPaymentId: razorpay_payment_id,
    });
    res.status(400).json({
      message: "Payment verification mismatch. Please contact support.",
    });
    return;
  }

  if (payment.status !== "captured") {
    res.status(202).json({
      message: `Payment is currently "${payment.status}". It will confirm automatically once captured.`,
      order: toOrderDTO(order),
    });
    return;
  }

  const confirmed = await confirmPaidRazorpayOrder({
    orderId: order._id,
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    signatureVerified: true,
    source: "checkout_verify",
    rawStatus: payment.status,
  });

  res.status(200).json({
    message: "Payment verified and order confirmed.",
    order: toOrderDTO(confirmed ?? order),
  });
}

/**
 * POST /api/orders/razorpay/fail — called when the user cancels the Razorpay
 * modal or a payment fails. Double-checks Razorpay first so a captured payment
 * is never accidentally cancelled.
 */
export async function markRazorpayFailed(
  req: Request,
  res: Response,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const parsed = failRazorpaySchema.safeParse(req.body);
  if (!parsed.success || !mongoose.isValidObjectId(parsed.data.orderId)) {
    res.status(400).json({ message: "Invalid failure report." });
    return;
  }

  const order = await OrderModel.findOne({
    _id: parsed.data.orderId,
    user: req.user.id,
  });
  if (!order) {
    res.status(404).json({ message: "Order not found." });
    return;
  }

  if (order.paymentStatus === "paid") {
    res.status(200).json({
      message: "Payment already completed.",
      order: toOrderDTO(order),
    });
    return;
  }

  // If Razorpay has a captured payment for this order, confirm instead of failing.
  if (order.razorpayOrderId && getRazorpayConfigStatus().enabled) {
    try {
      const razorpay = getRazorpayClient();
      const payments = await razorpay.orders.fetchPayments(order.razorpayOrderId);
      const captured = payments.items?.find(
        (p) =>
          p.status === "captured" &&
          p.currency === "INR" &&
          Number(p.amount) === order.totalAmount * 100,
      );
      if (captured) {
        const confirmed = await confirmPaidRazorpayOrder({
          orderId: order._id,
          razorpayOrderId: order.razorpayOrderId,
          razorpayPaymentId: captured.id,
          signatureVerified: true,
          source: "reconcile",
          rawStatus: captured.status,
        });
        res.status(200).json({
          message: "Payment was captured and your order is confirmed.",
          order: toOrderDTO(confirmed ?? order),
        });
        return;
      }
    } catch {
      // Proceed safely to release reservation if Razorpay check fails transiently.
    }
  }

  const updated = await releaseUnpaidOrderReservation({
    orderId: order._id,
    reason: parsed.data.reason ?? "Payment was cancelled or failed.",
    source: "client_fail",
    paymentStatus: "failed",
    razorpayPaymentId: parsed.data.razorpay_payment_id ?? null,
  });

  res.status(200).json({
    message: "Payment cancelled and reserved stock released.",
    order: toOrderDTO(updated ?? order),
  });
}

/** GET /api/orders — list only the authenticated customer's orders. */
export async function listMyOrders(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const docs = await OrderModel.find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({ orders: docs.map(toOrderDTO) });
}

/** GET /api/orders/:id — fetch one owned order by MongoDB _id or orderNumber. */
export async function getMyOrder(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const rawId = typeof req.params.id === "string" ? req.params.id.trim() : "";
  if (!rawId) {
    res.status(400).json({ message: "Order identifier is required." });
    return;
  }

  const orConditions: Record<string, unknown>[] = [{ orderNumber: rawId }];
  if (mongoose.isValidObjectId(rawId)) {
    orConditions.push({ _id: new mongoose.Types.ObjectId(rawId) });
  }

  const doc = await OrderModel.findOne({
    user: req.user.id,
    $or: orConditions,
  }).lean();

  if (!doc) {
    res.status(404).json({ message: "Order not found." });
    return;
  }

  res.status(200).json({ order: toOrderDTO(doc) });
}

/** POST /api/orders/:id/reconcile — checks Razorpay directly for interrupted payments. */
export async function reconcileOrderPayment(
  req: Request,
  res: Response,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const rawId = typeof req.params.id === "string" ? req.params.id.trim() : "";
  if (!mongoose.isValidObjectId(rawId)) {
    res.status(400).json({ message: "Invalid order ID." });
    return;
  }

  const order = await OrderModel.findOne({ _id: rawId, user: req.user.id });
  if (!order) {
    res.status(404).json({ message: "Order not found." });
    return;
  }

  if (order.paymentMethod !== "RAZORPAY" || !order.razorpayOrderId) {
    res.status(400).json({ message: "Only Razorpay orders can be reconciled." });
    return;
  }

  if (order.paymentStatus === "paid") {
    res.status(200).json({
      message: "Order payment is already confirmed.",
      order: toOrderDTO(order),
    });
    return;
  }

  const configStatus = getRazorpayConfigStatus();
  if (!configStatus.enabled) {
    res.status(503).json({
      message: configStatus.reason ?? "Razorpay Test Mode is not configured.",
    });
    return;
  }

  const razorpay = getRazorpayClient();
  const payments = await razorpay.orders.fetchPayments(order.razorpayOrderId);
  const captured = payments.items?.find(
    (p) =>
      p.status === "captured" &&
      p.currency === "INR" &&
      Number(p.amount) === order.totalAmount * 100,
  );

  if (captured) {
    const confirmed = await confirmPaidRazorpayOrder({
      orderId: order._id,
      razorpayOrderId: order.razorpayOrderId,
      razorpayPaymentId: captured.id,
      signatureVerified: true,
      source: "reconcile",
      rawStatus: captured.status,
    });
    res.status(200).json({
      message: "Payment found and confirmed.",
      order: toOrderDTO(confirmed ?? order),
    });
    return;
  }

  const isExpired =
    order.reservationExpiresAt !== null &&
    order.reservationExpiresAt.getTime() <= Date.now();
  if (isExpired && !order.stockReleased) {
    const cancelled = await releaseUnpaidOrderReservation({
      orderId: order._id,
      reason: "No captured payment found before reservation expired.",
      source: "reconcile",
      paymentStatus: "cancelled",
    });
    res.status(200).json({
      message: "Reservation expired with no captured payment. Stock released.",
      order: toOrderDTO(cancelled ?? order),
    });
    return;
  }

  res.status(200).json({
    message: "No captured payment found yet. Your order remains pending.",
    order: toOrderDTO(order),
  });
}

/** POST /api/orders/:id/cancel — cancels an eligible Placed/Confirmed unpaid order & restores stock. */
export async function cancelMyOrder(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const rawId = typeof req.params.id === "string" ? req.params.id.trim() : "";
  if (!mongoose.isValidObjectId(rawId)) {
    res.status(400).json({ message: "Invalid order ID." });
    return;
  }

  const order = await OrderModel.findOne({ _id: rawId, user: req.user.id });
  if (!order) {
    res.status(404).json({ message: "Order not found." });
    return;
  }

  if (order.orderStatus === "Cancelled") {
    res.status(200).json({
      message: "Order is already cancelled.",
      order: toOrderDTO(order),
    });
    return;
  }

  if (!["Placed", "Confirmed"].includes(order.orderStatus)) {
    res.status(409).json({
      message: `Orders in "${order.orderStatus}" status can no longer be cancelled.`,
    });
    return;
  }

  if (order.paymentStatus === "paid") {
    res.status(409).json({
      message:
        "Paid online orders require refund processing via support before cancellation.",
    });
    return;
  }

  const cancelled = await releaseUnpaidOrderReservation({
    orderId: order._id,
    reason: "Cancelled by customer.",
    source: "client_fail",
    paymentStatus: "cancelled",
  });

  res.status(200).json({
    message: "Order cancelled and stock restored.",
    order: toOrderDTO(cancelled ?? order),
  });
}

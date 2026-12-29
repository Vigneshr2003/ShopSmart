import mongoose, { Schema } from "mongoose";
import { PAYMENT_METHODS, PAYMENT_STATUSES } from "../types/order.types.js";
import type { PaymentMethod, PaymentStatus } from "../types/order.types.js";

export interface IPayment {
  order: mongoose.Types.ObjectId;
  orderNumber: string;
  user: mongoose.Types.ObjectId;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number; // INR integer rupees
  amountPaise: number;
  currency: "INR";
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  signatureVerified: boolean;
  source:
    | "cod"
    | "checkout_verify"
    | "webhook"
    | "reconcile"
    | "client_fail"
    | "expired"
    | "admin_update";
  failureReason: string | null;
  rawStatus: string | null;
  verifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    orderNumber: { type: String, required: true, index: true },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    method: { type: String, enum: PAYMENT_METHODS, required: true },
    status: { type: String, enum: PAYMENT_STATUSES, required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    amountPaise: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ["INR"], default: "INR", required: true },
    razorpayOrderId: { type: String, default: null, index: true },
    razorpayPaymentId: { type: String, default: null, index: true },
    signatureVerified: { type: Boolean, default: false, required: true },
    source: {
      type: String,
      enum: [
        "cod",
        "checkout_verify",
        "webhook",
        "reconcile",
        "client_fail",
        "expired",
        "admin_update",
      ],
      required: true,
    },
    failureReason: { type: String, default: null },
    rawStatus: { type: String, default: null },
    verifiedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export const PaymentModel = mongoose.model<IPayment>("Payment", paymentSchema);

export interface IPaymentEvent {
  eventId: string;
  eventType: string;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  processedAt: Date;
}

const paymentEventSchema = new Schema<IPaymentEvent>(
  {
    eventId: { type: String, required: true, unique: true, index: true },
    eventType: { type: String, required: true },
    razorpayOrderId: { type: String, default: null },
    razorpayPaymentId: { type: String, default: null },
    processedAt: { type: Date, default: Date.now, required: true },
  },
  { timestamps: false },
);

export const PaymentEventModel = mongoose.model<IPaymentEvent>(
  "PaymentEvent",
  paymentEventSchema,
);

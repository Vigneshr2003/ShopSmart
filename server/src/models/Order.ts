import mongoose, { Schema } from "mongoose";
import { ADDRESS_TYPES } from "../types/address.types.js";
import type { AddressSnapshot } from "../types/address.types.js";
import {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from "../types/order.types.js";
import type {
  OrderDTO,
  OrderItemSnapshot,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "../types/order.types.js";

export interface IOrder {
  orderNumber: string;
  user: mongoose.Types.ObjectId;
  clientRequestId: string;
  items: OrderItemSnapshot[];
  itemCount: number;
  shippingAddress: AddressSnapshot;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  listSubtotal: number;
  subtotal: number;
  totalDiscount: number;
  deliveryFee: number;
  totalAmount: number;
  currency: "INR";
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  stockReserved: boolean;
  stockReleased: boolean;
  reservationExpiresAt: Date | null;
  cartClearedAt: Date | null;
  confirmationEmailSentAt: Date | null;
  paidAt: Date | null;
  cancelledAt: Date | null;
  cancellationReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<OrderItemSnapshot>(
  {
    productId: { type: String, required: true },
    variantId: { type: String, required: true },
    variantSku: { type: String, required: true },
    productSlug: { type: String, required: true },
    title: { type: String, required: true },
    brand: { type: String, required: true },
    image: { type: String, default: "" },
    color: { type: String, default: null },
    size: { type: String, default: null },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    listPrice: { type: Number, required: true, min: 0 },
    discountPercentage: { type: Number, required: true, min: 0, max: 100 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const shippingAddressSchema = new Schema<AddressSnapshot>(
  {
    fullName: { type: String, required: true },
    mobileNumber: { type: String, required: true },
    pinCode: { type: String, required: true },
    houseNumber: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    addressType: { type: String, enum: ADDRESS_TYPES, required: true },
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    clientRequestId: {
      type: String,
      required: true,
      trim: true,
    },
    items: { type: [orderItemSchema], required: true },
    itemCount: { type: Number, required: true, min: 1 },
    shippingAddress: { type: shippingAddressSchema, required: true },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: "pending",
      required: true,
      index: true,
    },
    orderStatus: {
      type: String,
      enum: ORDER_STATUSES,
      default: "Placed",
      required: true,
      index: true,
    },
    listSubtotal: { type: Number, required: true, min: 0 },
    subtotal: { type: Number, required: true, min: 0 },
    totalDiscount: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ["INR"], default: "INR", required: true },
    razorpayOrderId: { type: String, default: null, index: true },
    razorpayPaymentId: { type: String, default: null, index: true },
    stockReserved: { type: Boolean, default: false, required: true },
    stockReleased: { type: Boolean, default: false, required: true },
    reservationExpiresAt: { type: Date, default: null, index: true },
    cartClearedAt: { type: Date, default: null },
    confirmationEmailSentAt: { type: Date, default: null },
    paidAt: { type: Date, default: null },
    cancelledAt: { type: Date, default: null },
    cancellationReason: { type: String, default: null },
  },
  { timestamps: true },
);

// Prevent duplicate order submissions from the same clientRequestId per user.
orderSchema.index({ user: 1, clientRequestId: 1 }, { unique: true });
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({
  paymentMethod: 1,
  paymentStatus: 1,
  stockReserved: 1,
  stockReleased: 1,
  reservationExpiresAt: 1,
});

export function toOrderDTO(
  doc: IOrder & { _id: mongoose.Types.ObjectId },
): OrderDTO {
  return {
    id: doc._id.toString(),
    orderNumber: doc.orderNumber,
    items: doc.items,
    itemCount: doc.itemCount,
    shippingAddress: doc.shippingAddress,
    paymentMethod: doc.paymentMethod,
    paymentStatus: doc.paymentStatus,
    orderStatus: doc.orderStatus,
    listSubtotal: doc.listSubtotal,
    subtotal: doc.subtotal,
    totalDiscount: doc.totalDiscount,
    deliveryFee: doc.deliveryFee,
    totalAmount: doc.totalAmount,
    currency: doc.currency,
    razorpayOrderId: doc.razorpayOrderId,
    razorpayPaymentId: doc.razorpayPaymentId,
    reservationExpiresAt: doc.reservationExpiresAt
      ? doc.reservationExpiresAt.toISOString()
      : null,
    paidAt: doc.paidAt ? doc.paidAt.toISOString() : null,
    cancelledAt: doc.cancelledAt ? doc.cancelledAt.toISOString() : null,
    cancellationReason: doc.cancellationReason,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export const OrderModel = mongoose.model<IOrder>("Order", orderSchema);

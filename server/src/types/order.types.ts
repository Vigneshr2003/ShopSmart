import type { AddressSnapshot } from "./address.types.js";

export const ORDER_STATUSES = [
  "Placed",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ["COD", "RAZORPAY"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = [
  "pending",
  "paid",
  "failed",
  "refunded",
  "cancelled",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface OrderItemSnapshot {
  productId: string;
  variantId: string;
  variantSku: string;
  productSlug: string;
  title: string;
  brand: string;
  image: string;
  color: string | null;
  size: string | null;
  quantity: number;
  unitPrice: number;
  listPrice: number;
  discountPercentage: number;
  lineTotal: number;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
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
  reservationExpiresAt: string | null;
  paidAt: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CheckoutQuoteDTO {
  itemCount: number;
  listSubtotal: number;
  subtotal: number;
  totalDiscount: number;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  totalAmount: number;
  currency: "INR";
  razorpayEnabled: boolean;
  razorpayReason: string | null;
  razorpayKeyId: string | null;
  hasStockIssues: boolean;
}

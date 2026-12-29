import type { AddressSnapshot } from "./address.types";

export type OrderStatus =
  | "Placed"
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export type PaymentMethod = "COD" | "RAZORPAY";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded"
  | "cancelled";

export interface OrderItem {
  readonly productId: string;
  readonly variantId: string;
  readonly variantSku: string;
  readonly productSlug: string;
  readonly title: string;
  readonly brand: string;
  readonly image: string;
  readonly color: string | null;
  readonly size: string | null;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly listPrice: number;
  readonly discountPercentage: number;
  readonly lineTotal: number;
}

export interface Order {
  readonly id: string;
  readonly orderNumber: string;
  readonly items: readonly OrderItem[];
  readonly itemCount: number;
  readonly shippingAddress: AddressSnapshot;
  readonly paymentMethod: PaymentMethod;
  readonly paymentStatus: PaymentStatus;
  readonly orderStatus: OrderStatus;
  readonly listSubtotal: number;
  readonly subtotal: number;
  readonly totalDiscount: number;
  readonly deliveryFee: number;
  readonly totalAmount: number;
  readonly currency: "INR";
  readonly razorpayOrderId: string | null;
  readonly razorpayPaymentId: string | null;
  readonly reservationExpiresAt: string | null;
  readonly paidAt: string | null;
  readonly cancelledAt: string | null;
  readonly cancellationReason: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CheckoutQuote {
  readonly itemCount: number;
  readonly listSubtotal: number;
  readonly subtotal: number;
  readonly totalDiscount: number;
  readonly deliveryFee: number;
  readonly freeDeliveryThreshold: number;
  readonly totalAmount: number;
  readonly currency: "INR";
  readonly razorpayEnabled: boolean;
  readonly razorpayReason: string | null;
  readonly razorpayKeyId: string | null;
  readonly hasStockIssues: boolean;
}

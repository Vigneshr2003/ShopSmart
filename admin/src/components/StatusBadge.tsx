import type { OrderStatus, PaymentStatus } from "../types/admin.types";

const ORDER_STYLES: Record<OrderStatus, string> = {
  Placed: "bg-ivory text-charcoal border-border",
  Confirmed: "bg-olive/12 text-olive border-olive/30",
  Processing: "bg-olive/12 text-olive border-olive/30",
  Shipped: "bg-charcoal/8 text-charcoal border-charcoal/20",
  "Out for Delivery": "bg-olive text-ivory border-olive",
  Delivered: "bg-emerald/15 text-emerald border-emerald/35",
  Cancelled: "bg-error/10 text-error border-error/30",
};

const PAYMENT_STYLES: Record<PaymentStatus, string> = {
  pending: "bg-ivory text-muted border-border",
  paid: "bg-emerald/15 text-emerald border-emerald/35",
  failed: "bg-error/10 text-error border-error/30",
  refunded: "bg-charcoal/8 text-charcoal border-charcoal/20",
  cancelled: "bg-error/10 text-error border-error/30",
};

export function OrderStatusBadge({ status }: { readonly status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.08em] ${ORDER_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { readonly status: PaymentStatus }) {
  return (
    <span
      className={`inline-flex items-center border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.08em] ${PAYMENT_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

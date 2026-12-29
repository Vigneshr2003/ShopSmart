import { useEffect, useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { OrderStatusBadge, PaymentStatusBadge } from "../components/StatusBadge";
import { api, extractApiError, formatINR, resolveImageUrl } from "../lib/api";
import { ORDER_STATUSES } from "../types/admin.types";
import type {
  AdminOrder,
  AdminPayment,
  OrderStatus,
  PaymentStatus,
} from "../types/admin.types";

export function OrderDetail() {
  const { id = "" } = useParams<{ id: string }>();
  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [nextOrderStatus, setNextOrderStatus] = useState<OrderStatus>("Placed");
  const [nextPaymentStatus, setNextPaymentStatus] =
    useState<PaymentStatus>("pending");
  const [cancellationReason, setCancellationReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api
      .get<{ order: AdminOrder; payments: AdminPayment[] }>(
        `/admin/orders/${id}`,
      )
      .then(({ data }) => {
        if (!active) return;
        setOrder(data.order);
        setPayments(data.payments);
        setNextOrderStatus(data.order.orderStatus);
        setNextPaymentStatus(data.order.paymentStatus);
      })
      .catch((err: unknown) => {
        if (active) setError(extractApiError(err));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleSaveStatus = async () => {
    if (!order || saving) return;
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const payload: {
        orderStatus: OrderStatus;
        paymentStatus?: PaymentStatus;
        cancellationReason?: string;
      } = { orderStatus: nextOrderStatus };

      // Only send paymentStatus when the admin actually changed it so server-side
      // rules (e.g., auto-cancelling pending payment on Cancel, or settling COD on
      // Delivered) are never accidentally overwritten by a stale dropdown value.
      if (nextPaymentStatus !== order.paymentStatus) {
        payload.paymentStatus = nextPaymentStatus;
      }
      if (nextOrderStatus === "Cancelled" && cancellationReason.trim()) {
        payload.cancellationReason = cancellationReason.trim();
      }

      const { data } = await api.patch<{
        order: AdminOrder;
        payments: AdminPayment[];
        message: string;
      }>(`/admin/orders/${order.id}/status`, payload);

      setOrder((prev) => (prev ? { ...prev, ...data.order } : data.order));
      setPayments(data.payments);
      setNextOrderStatus(data.order.orderStatus);
      setNextPaymentStatus(data.order.paymentStatus);
      setCancellationReason("");
      setMessage(data.message);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return <div className="skeleton-shimmer h-96 border border-border" />;
  }

  if (!order) {
    return (
      <div className="border border-error/35 bg-surface p-8 text-center">
        <p className="font-display text-lg font-semibold">Order not found</p>
        <p className="mt-1 text-muted">{error}</p>
        <Link to="/orders" className="mt-4 inline-block text-olive underline">
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/orders"
          className="mb-2 inline-flex items-center gap-1.5 text-[0.76rem] text-muted hover:text-charcoal"
        >
          <ArrowLeft size={14} /> Back to Orders
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[1.65rem] font-semibold text-charcoal">
              {order.orderNumber}
            </h1>
            <p className="text-[0.8rem] text-muted">
              {order.customer.name} ({order.customer.email}) · Placed{" "}
              {new Date(order.createdAt).toLocaleString("en-IN")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <OrderStatusBadge status={order.orderStatus} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        </div>
      </div>

      {message && (
        <p role="status" className="border-l-2 border-olive bg-surface px-4 py-2.5 text-[0.84rem]">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="border-l-2 border-error bg-error/8 px-4 py-2.5 text-[0.84rem] text-error">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        {/* Items & Payment Audit Log */}
        <div className="space-y-6 xl:col-span-8">
          <div className="border border-border bg-surface p-5">
            <h2 className="mb-3 text-[1.05rem] font-semibold">
              Purchased Items ({order.itemCount})
            </h2>
            <ul className="divide-y divide-border/70">
              {order.items.map((item) => (
                <li
                  key={`${item.productId}:${item.variantId}`}
                  className="flex gap-4 py-3"
                >
                  <img
                    src={resolveImageUrl(item.image)}
                    alt=""
                    className="h-16 w-12 shrink-0 bg-ivory-soft object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-charcoal">{item.title}</p>
                    <p className="text-[0.76rem] text-muted">
                      {[item.color, item.size].filter(Boolean).join(" · ")} · Qty{" "}
                      {item.quantity} · SKU {item.variantSku}
                    </p>
                  </div>
                  <p className="font-medium tabular-nums">
                    {formatINR(item.lineTotal)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-1.5 border-t border-border pt-3 text-[0.84rem]">
              <div className="flex justify-between">
                <dt className="text-muted">Items subtotal</dt>
                <dd className="tabular-nums">{formatINR(order.listSubtotal)}</dd>
              </div>
              {order.totalDiscount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-muted">Discounts</dt>
                  <dd className="text-olive tabular-nums">
                    −{formatINR(order.totalDiscount)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted">Delivery</dt>
                <dd className="tabular-nums">
                  {order.deliveryFee === 0 ? "FREE" : formatINR(order.deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2 font-semibold">
                <dt>Total Amount</dt>
                <dd className="tabular-nums">{formatINR(order.totalAmount)}</dd>
              </div>
            </dl>
          </div>

          <div className="border border-border bg-surface p-5">
            <h2 className="mb-3 text-[1.05rem] font-semibold">
              Payment Audit Trail
            </h2>
            {payments.length === 0 ? (
              <p className="text-[0.82rem] text-muted">No payment logs recorded.</p>
            ) : (
              <>
                <div className="space-y-2.5 md:hidden">
                  {payments.map((p) => (
                    <div key={p.id} className="border border-border bg-ivory/35 p-3 text-[0.8rem]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-charcoal">{p.method}</span>
                        <PaymentStatusBadge status={p.status} />
                      </div>
                      <p className="mt-1 text-[0.74rem] text-muted">
                        Source: {p.source} · Verified: {p.signatureVerified ? "Yes" : "—"}
                      </p>
                      {p.razorpayPaymentId && (
                        <p className="mt-1 break-all font-mono text-[0.7rem] text-muted">
                          {p.razorpayPaymentId}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-[0.8rem]">
                    <thead className="border-b border-border text-[0.62rem] uppercase tracking-[0.1em] text-muted">
                      <tr>
                        <th className="py-2 pr-3">Method</th>
                        <th className="py-2 pr-3">Status</th>
                        <th className="py-2 pr-3">Source</th>
                        <th className="py-2 pr-3">Signature</th>
                        <th className="py-2">Payment ID</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {payments.map((p) => (
                        <tr key={p.id}>
                          <td className="py-2 pr-3">{p.method}</td>
                          <td className="py-2 pr-3">
                            <PaymentStatusBadge status={p.status} />
                          </td>
                          <td className="py-2 pr-3 text-muted">{p.source}</td>
                          <td className="py-2 pr-3">
                            {p.signatureVerified ? "Verified" : "—"}
                          </td>
                          <td className="py-2 font-mono text-[0.72rem] text-muted">
                            {p.razorpayPaymentId ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Fulfillment Controls & Shipping Address */}
        <aside className="space-y-4 xl:col-span-4">
          <div className="space-y-4 border border-border bg-surface p-5">
            <h2 className="text-[1.05rem] font-semibold">Update Fulfillment</h2>

            <div>
              <label className="label-caps mb-1 block text-muted">
                Order Status
              </label>
              <select
                value={nextOrderStatus}
                disabled={order.orderStatus === "Cancelled" || saving}
                onChange={(e) =>
                  setNextOrderStatus(e.target.value as OrderStatus)
                }
                className="w-full border border-border bg-surface px-3 py-2 text-[0.84rem] focus:border-olive focus:outline-none disabled:cursor-not-allowed disabled:bg-ivory-soft disabled:text-muted"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {nextOrderStatus === "Cancelled" &&
              order.orderStatus !== "Cancelled" && (
                <div>
                  <label className="label-caps mb-1 block text-muted">
                    Cancellation Reason (Optional)
                  </label>
                  <input
                    type="text"
                    value={cancellationReason}
                    onChange={(e) => setCancellationReason(e.target.value)}
                    placeholder="e.g., Out of stock / customer requested"
                    className="w-full border border-border bg-surface px-3 py-2 text-[0.82rem] focus:border-olive focus:outline-none"
                  />
                </div>
              )}

            <div>
              <label className="label-caps mb-1 block text-muted">
                Payment Status
              </label>
              <select
                value={nextPaymentStatus}
                disabled={saving}
                onChange={(e) =>
                  setNextPaymentStatus(e.target.value as PaymentStatus)
                }
                className="w-full border border-border bg-surface px-3 py-2 text-[0.84rem] focus:border-olive focus:outline-none disabled:cursor-not-allowed disabled:bg-ivory-soft disabled:text-muted"
              >
                <option value="pending">pending</option>
                <option value="paid">paid</option>
                <option value="failed">failed</option>
                <option value="refunded">refunded</option>
                <option value="cancelled">cancelled</option>
              </select>
            </div>

            <button
              type="button"
              disabled={
                saving ||
                (nextOrderStatus === order.orderStatus &&
                  nextPaymentStatus === order.paymentStatus)
              }
              onClick={() => void handleSaveStatus()}
              className="flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 bg-charcoal text-[0.74rem] font-medium uppercase tracking-[0.1em] text-ivory hover:bg-olive disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              {saving ? "Updating..." : "Save Status"}
            </button>

            <p className="text-[0.72rem] text-muted">
              {order.orderStatus === "Cancelled"
                ? "Cancelled orders cannot be reopened after stock is restored. You can still update Payment Status (e.g., refunded)."
                : "Marking COD Delivered automatically settles payment as paid. Cancelling restores stock once and cancels pending payment."}
            </p>
          </div>

          <div className="border border-border bg-surface p-5 text-[0.84rem]">
            <p className="label-caps mb-2 text-olive">Shipping Address</p>
            <p className="font-medium text-charcoal">
              {order.shippingAddress.fullName}
            </p>
            <p className="mt-1 leading-[1.55] text-muted">
              {order.shippingAddress.houseNumber}, {order.shippingAddress.street}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state} —{" "}
              {order.shippingAddress.pinCode}
            </p>
            <p className="mt-1 text-charcoal">
              Phone: {order.shippingAddress.mobileNumber}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

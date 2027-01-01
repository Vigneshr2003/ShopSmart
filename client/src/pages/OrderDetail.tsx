import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ImageOff,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { api, extractApiError, resolveImageUrl } from "../lib/api";
import { formatINR } from "../lib/productsApi";
import type { Order, OrderStatus } from "../types/order.types";
import { BackButton } from "../components/common/BackButton";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";
import { OrdersSkeleton } from "../components/common/Skeleton";

const STATUS_TIMELINE: readonly OrderStatus[] = [
  "Placed",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

export function OrderDetail() {
  const { orderId = "" } = useParams<{ orderId: string }>();
  const location = useLocation();
  const justPlaced = Boolean(
    (location.state as { justPlaced?: boolean } | null)?.justPlaced,
  );

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [actionBusy, setActionBusy] = useState<"reconcile" | "cancel" | null>(
    null,
  );
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  useEffect(() => {
    if (!showCancelConfirm) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowCancelConfirm(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showCancelConfirm]);

  const loadOrder = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .get<{ order: Order }>(`/orders/${orderId}`)
      .then(({ data }) => {
        if (!cancelled) {
          setOrder(data.order);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(extractApiError(err));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [orderId, reloadTick]);

  const handleReconcile = async () => {
    if (!order || actionBusy) return;
    setActionBusy("reconcile");
    setActionMessage(null);
    try {
      const { data } = await api.post<{ order: Order; message: string }>(
        `/orders/${order.id}/reconcile`,
      );
      setOrder(data.order);
      setActionMessage(data.message);
    } catch (err) {
      setActionMessage(extractApiError(err));
    } finally {
      setActionBusy(null);
    }
  };

  const handleCancel = async () => {
    if (!order || actionBusy) return;
    setShowCancelConfirm(false);
    setActionBusy("cancel");
    setActionMessage(null);
    try {
      const { data } = await api.post<{ order: Order; message: string }>(
        `/orders/${order.id}/cancel`,
      );
      setOrder(data.order);
      setActionMessage(data.message);
    } catch (err) {
      setActionMessage(extractApiError(err));
    } finally {
      setActionBusy(null);
    }
  };

  const timelineIdx = order ? STATUS_TIMELINE.indexOf(order.orderStatus) : -1;
  const canCancel = Boolean(
    order &&
      ["Placed", "Confirmed"].includes(order.orderStatus) &&
      order.paymentStatus !== "paid",
  );
  const canReconcile = Boolean(
    order &&
      order.paymentMethod === "RAZORPAY" &&
      order.paymentStatus === "pending",
  );

  return (
    <>
      <PageHero
        backButton={<BackButton fallbackTo="/orders" label="All Orders" />}
        eyebrow={justPlaced ? "Order Confirmation" : "Order Details"}
        title={order ? order.orderNumber : "Order Details"}
        description={
          order
            ? `Placed on ${new Date(order.createdAt).toLocaleString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}`
            : "Review your order status, items, payment, and delivery details."
        }
        meta={order ? order.orderStatus : undefined}
      />

      <section className="py-8 sm:py-10 lg:rounded-b-[32px]">
        <Container>
          {isLoading ? (
            <OrdersSkeleton />
          ) : error || !order ? (
            <div className="border border-error/30 bg-surface px-6 py-12 text-center">
              <p className="font-display text-[1.35rem] font-semibold text-charcoal">
                Unable to load order
              </p>
              <p className="mt-1.5 text-[0.9rem] text-muted">
                {error ?? "Order not found."}
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <Button type="button" variant="outline" onClick={() => void loadOrder()}>
                  <RefreshCw size={14} className="mr-1 inline" /> Retry
                </Button>
                <Button to="/orders" variant="primary" showArrow>
                  My Orders
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {justPlaced && order.orderStatus !== "Cancelled" && (
                <div className="flex items-start gap-3 border border-olive/35 bg-olive/10 p-4 text-charcoal">
                  <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-olive" />
                  <div>
                    <p className="font-medium">
                      Thank you — your order {order.orderNumber} is received.
                    </p>
                    <p className="mt-0.5 text-[0.84rem] text-muted">
                      A confirmation email will be sent to your registered email
                      address.
                    </p>
                  </div>
                </div>
              )}

              {order.orderStatus === "Cancelled" && (
                <div className="flex items-start gap-3 border border-error/35 bg-error/8 p-4 text-error">
                  <XCircle size={20} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium">This order was cancelled.</p>
                    {order.cancellationReason && (
                      <p className="mt-0.5 text-[0.84rem]">
                        {order.cancellationReason}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {actionMessage && (
                <p
                  role="status"
                  className="border-l-2 border-olive bg-surface px-4 py-3 text-[0.86rem] text-charcoal"
                >
                  {actionMessage}
                </p>
              )}

              {/* Status Timeline */}
              {order.orderStatus !== "Cancelled" && (
                <div className="border border-border bg-surface p-5">
                  <p className="editorial-label mb-4 text-[0.62rem] text-muted">
                    Order Status
                  </p>
                  <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    {STATUS_TIMELINE.map((step, index) => {
                      const done = timelineIdx >= index;
                      return (
                        <li key={step} className="flex items-center gap-2">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[0.68rem] font-semibold ${
                              done
                                ? "bg-olive text-ivory"
                                : "border border-border bg-ivory text-muted"
                            }`}
                          >
                            {index + 1}
                          </span>
                          <span
                            className={`text-[0.78rem] font-medium ${
                              done ? "text-charcoal" : "text-muted"
                            }`}
                          >
                            {step}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}

              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                {/* Items */}
                <div className="border border-border bg-surface p-5 lg:col-span-8">
                  <h2 className="mb-3 font-display text-[1.15rem] font-semibold text-charcoal">
                    Items ({order.itemCount})
                  </h2>
                  <ul className="divide-y divide-border">
                    {order.items.map((item) => (
                      <li
                        key={`${item.productId}:${item.variantId}`}
                        className="flex gap-4 py-3.5"
                      >
                        <Link
                          to={`/products/${item.productSlug}`}
                          className="aspect-[4/5] w-16 shrink-0 overflow-hidden bg-ivory-soft sm:w-20"
                        >
                          {item.image ? (
                            <img
                              src={resolveImageUrl(item.image)}
                              alt={item.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-muted">
                              <ImageOff size={16} />
                            </div>
                          )}
                        </Link>
                        <div className="min-w-0 flex-1">
                          <p className="editorial-label text-[0.58rem] text-olive">
                            {item.brand}
                          </p>
                          <Link
                            to={`/products/${item.productSlug}`}
                            className="block truncate text-[0.94rem] font-medium text-charcoal hover:text-olive"
                          >
                            {item.title}
                          </Link>
                          <p className="mt-0.5 text-[0.78rem] text-muted">
                            {[item.color, item.size].filter(Boolean).join(" · ")}
                            {item.color || item.size ? " · " : ""}Qty{" "}
                            {item.quantity} · SKU {item.variantSku}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-display text-[0.98rem] font-semibold text-charcoal tabular-nums">
                            {formatINR(item.lineTotal)}
                          </p>
                          <p className="text-[0.72rem] text-muted tabular-nums">
                            {formatINR(item.unitPrice)} each
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Payment + Address + Totals */}
                <aside className="space-y-4 lg:col-span-4">
                  <div className="border border-border bg-surface p-5">
                    <h2 className="font-display text-[1.1rem] font-semibold text-charcoal">
                      Payment Summary
                    </h2>
                    <dl className="mt-3 space-y-2 border-b border-border pb-3 text-[0.84rem]">
                      <div className="flex justify-between">
                        <dt className="text-muted">Method</dt>
                        <dd className="font-medium text-charcoal">
                          {order.paymentMethod === "COD"
                            ? "Cash on Delivery"
                            : "Razorpay (Test)"}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted">Payment Status</dt>
                        <dd className="capitalize font-medium text-charcoal">
                          {order.paymentStatus}
                        </dd>
                      </div>
                      {order.razorpayPaymentId && (
                        <div className="flex justify-between gap-2">
                          <dt className="text-muted">Payment ID</dt>
                          <dd className="truncate font-mono text-[0.74rem] text-charcoal">
                            {order.razorpayPaymentId}
                          </dd>
                        </div>
                      )}
                    </dl>

                    <dl className="mt-3 space-y-1.5 border-b border-border pb-3 text-[0.84rem]">
                      <div className="flex justify-between">
                        <dt className="text-muted">Items subtotal</dt>
                        <dd className="tabular-nums">
                          {formatINR(order.listSubtotal)}
                        </dd>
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
                        <dd className="text-olive tabular-nums">
                          {order.deliveryFee === 0
                            ? "FREE"
                            : formatINR(order.deliveryFee)}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-3 flex items-baseline justify-between">
                      <span className="font-semibold text-charcoal">Total</span>
                      <span className="font-display text-[1.35rem] font-semibold text-charcoal tabular-nums">
                        {formatINR(order.totalAmount)}
                      </span>
                    </div>

                    {(canReconcile || canCancel) && (
                      <div className="mt-4 space-y-2">
                        {canReconcile && (
                          <Button
                            type="button"
                            variant="primary"
                            loading={actionBusy === "reconcile"}
                            disabled={Boolean(actionBusy)}
                            onClick={() => void handleReconcile()}
                            className="w-full"
                          >
                            Verify Payment Status
                          </Button>
                        )}
                        {canCancel && (
                          <Button
                            type="button"
                            variant="outline"
                            loading={actionBusy === "cancel"}
                            disabled={Boolean(actionBusy)}
                            onClick={() => setShowCancelConfirm(true)}
                            className="w-full"
                          >
                            Cancel Order
                          </Button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="border border-border bg-surface p-5 text-[0.84rem]">
                    <p className="editorial-label mb-2 text-[0.6rem] text-olive">
                      Delivery Address
                    </p>
                    <p className="font-medium text-charcoal">
                      {order.shippingAddress.fullName}
                    </p>
                    <p className="mt-1 leading-[1.55] text-muted">
                      {order.shippingAddress.houseNumber},{" "}
                      {order.shippingAddress.street}
                      <br />
                      {order.shippingAddress.city},{" "}
                      {order.shippingAddress.state} —{" "}
                      {order.shippingAddress.pinCode}
                    </p>
                    <p className="mt-1 text-charcoal">
                      Mobile: {order.shippingAddress.mobileNumber}
                    </p>
                  </div>
                </aside>
              </div>
            </div>
          )}
        </Container>
      </section>

      {showCancelConfirm && order && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-charcoal/55 p-0 backdrop-blur-[3px] sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowCancelConfirm(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-order-title"
            aria-describedby="cancel-order-description"
            className="w-full max-w-md border border-border bg-ivory p-5 shadow-2xl sm:p-7"
          >
            <div className="flex items-start gap-3.5 sm:gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-error/20 bg-error/8 text-error sm:h-12 sm:w-12">
                <AlertTriangle size={21} strokeWidth={1.7} aria-hidden="true" />
              </div>
              <div className="min-w-0 pt-0.5">
                <p className="editorial-label text-[0.62rem] text-error">
                  Order cancellation
                </p>
                <h2
                  id="cancel-order-title"
                  className="mt-1 font-display text-[1.3rem] leading-tight font-semibold text-charcoal sm:text-[1.45rem]"
                >
                  Cancel this order?
                </h2>
                <p
                  id="cancel-order-description"
                  className="mt-2 text-[0.86rem] leading-relaxed text-muted"
                >
                  Do you want to cancel order{" "}
                  <span className="font-medium text-charcoal">
                    {order.orderNumber}
                  </span>
                  ? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowCancelConfirm(false)}
                className="w-full"
              >
                Keep Order
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => void handleCancel()}
                className="w-full border-error bg-error hover:border-error hover:bg-error"
              >
                Yes, Cancel Order
              </Button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

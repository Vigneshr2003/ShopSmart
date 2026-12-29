import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ImageOff, Package, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { api, extractApiError, resolveImageUrl } from "../lib/api";
import { formatINR } from "../lib/productsApi";
import type { Order, OrderStatus, PaymentStatus } from "../types/order.types";
import { BackButton } from "../components/common/BackButton";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";
import { OrdersSkeleton } from "../components/common/Skeleton";

const ORDER_STATUS_STYLE: Record<OrderStatus, string> = {
  Placed: "bg-ivory text-charcoal border-border",
  Confirmed: "bg-olive/12 text-olive border-olive/30",
  Processing: "bg-olive/12 text-olive border-olive/30",
  Shipped: "bg-charcoal/8 text-charcoal border-charcoal/20",
  "Out for Delivery": "bg-olive text-ivory border-olive",
  Delivered: "bg-olive text-ivory border-olive",
  Cancelled: "bg-error/10 text-error border-error/30",
};

const PAYMENT_STATUS_STYLE: Record<PaymentStatus, string> = {
  pending: "text-muted",
  paid: "text-olive font-medium",
  failed: "text-error font-medium",
  refunded: "text-charcoal",
  cancelled: "text-error",
};

export function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const loadOrders = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .get<{ orders: Order[] }>("/orders")
      .then(({ data }) => {
        if (!cancelled) {
          setOrders(data.orders);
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
  }, [reloadTick]);

  return (
    <>
      <PageHero
        eyebrow="My Account"
        title="Orders"
        description="Track active deliveries and review past purchases placed with your ShopSmart account."
        meta={isLoading ? undefined : `${orders.length} Order${orders.length === 1 ? "" : "s"}`}
        backButton={<BackButton fallbackTo="/account" />}
      />

      <section className="py-8 sm:py-10 lg:rounded-b-[32px]">
        <Container>
          {isLoading ? (
            <OrdersSkeleton />
          ) : error ? (
            <div className="border border-error/30 bg-surface px-6 py-12 text-center">
              <p className="font-display text-[1.35rem] font-semibold text-charcoal">
                Couldn&apos;t load your orders
              </p>
              <p className="mt-1.5 text-[0.9rem] text-muted">{error}</p>
              <button
                type="button"
                onClick={() => void loadOrders()}
                className="mt-5 inline-flex min-h-[40px] cursor-pointer items-center gap-2 bg-charcoal px-5 text-[0.75rem] font-medium uppercase tracking-[0.1em] text-ivory hover:bg-olive"
              >
                <RefreshCw size={14} />
                Retry
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="border border-border bg-surface px-6 py-16 text-center">
              <Package
                size={30}
                strokeWidth={1.35}
                aria-hidden="true"
                className="mx-auto text-olive"
              />
              <h2 className="mt-4 font-display text-[1.5rem] font-semibold text-charcoal">
                No orders placed yet
              </h2>
              <p className="mx-auto mt-2 max-w-md text-[0.9rem] text-muted">
                Once you complete an order, tracking updates and receipts will
                appear here automatically.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button to="/men" variant="primary" showArrow>
                  Shop Men
                </Button>
                <Button to="/women" variant="outline" showArrow>
                  Shop Women
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  to={`/orders/${order.id}`}
                  className="group block border border-border bg-surface p-4 transition-colors hover:border-charcoal/45 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                    <div>
                      <p className="text-[0.88rem] font-semibold text-charcoal">
                        {order.orderNumber}
                      </p>
                      <p className="text-[0.76rem] text-muted">
                        Placed{" "}
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}{" "}
                        · {order.paymentMethod === "COD" ? "Cash on Delivery" : "Razorpay"} ·{" "}
                        <span className={`capitalize ${PAYMENT_STATUS_STYLE[order.paymentStatus]}`}>
                          Payment {order.paymentStatus}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`border px-2.5 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.09em] ${ORDER_STATUS_STYLE[order.orderStatus]}`}
                      >
                        {order.orderStatus}
                      </span>
                      <span className="font-display text-[1.05rem] font-semibold text-charcoal tabular-nums">
                        {formatINR(order.totalAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex gap-2">
                        {order.items.slice(0, 4).map((item) => (
                          <div
                            key={`${item.productId}:${item.variantId}`}
                            className="aspect-[4/5] w-12 overflow-hidden bg-ivory-soft sm:w-14"
                          >
                            {item.image ? (
                              <img
                                src={resolveImageUrl(item.image)}
                                alt={item.title}
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-muted">
                                <ImageOff size={14} />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[0.86rem] font-medium text-charcoal">
                          {order.items[0]?.title}
                          {order.items.length > 1
                            ? ` + ${order.items.length - 1} more`
                            : ""}
                        </p>
                        <p className="text-[0.76rem] text-muted">
                          {order.itemCount} item{order.itemCount === 1 ? "" : "s"} ·{" "}
                          {order.shippingAddress.city}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1 text-[0.74rem] font-medium uppercase tracking-[0.1em] text-charcoal transition-colors group-hover:text-olive">
                      View Details
                      <ArrowRight
                        size={14}
                        className="transition-transform group-hover:translate-x-0.5"
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}

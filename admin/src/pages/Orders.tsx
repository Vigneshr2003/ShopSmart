import { useCallback, useEffect, useState } from "react";
import { ArrowRight, RefreshCw, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { OrderStatusBadge, PaymentStatusBadge } from "../components/StatusBadge";
import { api, extractApiError, formatINR } from "../lib/api";
import { ORDER_STATUSES } from "../types/admin.types";
import type { AdminOrder } from "../types/admin.types";

interface OrdersResponse {
  orders: AdminOrder[];
  total: number;
  page: number;
  totalPages: number;
}

export function Orders() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setTick((p) => p + 1);
  }, []);

  useEffect(() => {
    let active = true;
    const params: Record<string, string | number> = { page, limit: 15 };
    if (search.trim()) params.search = search.trim();
    if (status) params.status = status;
    if (paymentMethod) params.paymentMethod = paymentMethod;

    api
      .get<OrdersResponse>("/admin/orders", { params })
      .then(({ data }) => {
        if (!active) return;
        setOrders(data.orders);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setError(null);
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
  }, [page, search, status, paymentMethod, tick]);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div>
        <p className="label-caps text-olive">Fulfillment</p>
        <h1 className="mt-0.5 text-[1.4rem] font-semibold text-charcoal sm:text-[1.65rem]">
          Orders ({total})
        </h1>
      </div>

      {/* Responsive Filter Bar */}
      <div className="space-y-2.5 border border-border bg-surface p-3 sm:flex sm:items-center sm:gap-3 sm:space-y-0 sm:p-3.5">
        <div className="relative flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Order #, customer, city, phone..."
            className="w-full border border-border bg-ivory/40 py-2 pr-3 pl-9 text-[0.84rem] focus:border-olive focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-[1fr_1fr_auto] gap-2 sm:flex sm:items-center">
          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            className="min-h-[38px] border border-border bg-surface px-2.5 text-[0.8rem] focus:border-olive focus:outline-none"
          >
            <option value="">All Status</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={paymentMethod}
            onChange={(e) => {
              setPage(1);
              setPaymentMethod(e.target.value);
            }}
            className="min-h-[38px] border border-border bg-surface px-2.5 text-[0.8rem] focus:border-olive focus:outline-none"
          >
            <option value="">All Pay</option>
            <option value="COD">COD</option>
            <option value="RAZORPAY">Razorpay</option>
          </select>

          <button
            type="button"
            onClick={reload}
            aria-label="Refresh orders"
            className="inline-flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center border border-border hover:border-charcoal"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="border-l-2 border-error bg-error/8 px-4 py-2.5 text-[0.82rem] text-error">
          {error}
        </p>
      )}

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="skeleton-shimmer h-28 border border-border" />
          ))
        ) : orders.length === 0 ? (
          <div className="border border-border bg-surface px-4 py-10 text-center text-[0.84rem] text-muted">
            No orders found.
          </div>
        ) : (
          orders.map((order) => (
            <Link
              key={order.id}
              to={`/orders/${order.id}`}
              className="block border border-border bg-surface p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-charcoal">
                    {order.orderNumber}
                  </p>
                  <p className="text-[0.72rem] text-muted">
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    · {order.itemCount} item{order.itemCount === 1 ? "" : "s"}
                  </p>
                </div>
                <p className="shrink-0 font-display text-[1rem] font-semibold tabular-nums text-charcoal">
                  {formatINR(order.totalAmount)}
                </p>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <OrderStatusBadge status={order.orderStatus} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>
                <span className="inline-flex items-center gap-1 text-[0.72rem] font-medium uppercase tracking-[0.08em] text-olive">
                  Manage <ArrowRight size={12} />
                </span>
              </div>
              <p className="mt-1.5 truncate text-[0.74rem] text-muted">
                {order.customer.name} · {order.shippingAddress.city} ·{" "}
                {order.paymentMethod}
              </p>
            </Link>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto border border-border bg-surface md:block">
        <table className="w-full min-w-[780px] text-left text-[0.84rem]">
          <thead className="border-b border-border bg-ivory/60 text-[0.62rem] uppercase tracking-[0.11em] text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Order</th>
              <th className="px-3 py-3 font-semibold">Customer</th>
              <th className="px-3 py-3 font-semibold">Method / Payment</th>
              <th className="px-3 py-3 font-semibold">Order Status</th>
              <th className="px-3 py-3 font-semibold">Total</th>
              <th className="px-4 py-3 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx}>
                  <td colSpan={6} className="px-4 py-3">
                    <div className="skeleton-shimmer h-10 w-full" />
                  </td>
                </tr>
              ))
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-muted">
                  No orders found.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="hover:bg-ivory/35">
                  <td className="px-4 py-3">
                    <p className="font-medium text-charcoal">{order.orderNumber}</p>
                    <p className="text-[0.72rem] text-muted">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      · {order.itemCount} item{order.itemCount === 1 ? "" : "s"}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <p className="text-charcoal">{order.customer.name}</p>
                    <p className="text-[0.72rem] text-muted">
                      {order.shippingAddress.city}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-col items-start gap-1">
                      <span className="text-[0.74rem] font-medium text-charcoal">
                        {order.paymentMethod}
                      </span>
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <OrderStatusBadge status={order.orderStatus} />
                  </td>
                  <td className="px-3 py-3 font-medium tabular-nums text-charcoal">
                    {formatINR(order.totalAmount)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/orders/${order.id}`}
                      className="inline-flex items-center gap-1 border border-border px-2.5 py-1 text-[0.72rem] font-medium hover:border-charcoal"
                    >
                      Manage <ArrowRight size={12} />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[0.8rem] text-muted">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="min-h-[38px] cursor-pointer border border-border bg-surface px-3.5 disabled:opacity-45"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="min-h-[38px] cursor-pointer border border-border bg-surface px-3.5 disabled:opacity-45"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

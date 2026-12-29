import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  IndianRupee,
  Package,
  RefreshCw,
  ShoppingBag,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { OrderStatusBadge } from "../components/StatusBadge";
import { api, extractApiError, formatINR, resolveImageUrl } from "../lib/api";
import type { AdminOverviewData } from "../types/admin.types";

export function Overview() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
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
    api
      .get<AdminOverviewData>("/admin/overview")
      .then(({ data: payload }) => {
        if (active) setData(payload);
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
  }, [tick]);

  if (isLoading) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton-shimmer h-24 border border-border sm:h-28" />
          ))}
        </div>
        <div className="skeleton-shimmer h-60 border border-border sm:h-72" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="border border-error/35 bg-surface p-6 text-center sm:p-8">
        <p className="font-display text-lg font-semibold">Failed to load overview</p>
        <p className="mt-1 text-muted">{error}</p>
        <button
          type="button"
          onClick={reload}
          className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-2 bg-charcoal px-4 py-2 text-[0.74rem] uppercase tracking-[0.1em] text-ivory hover:bg-olive"
        >
          <RefreshCw size={14} /> Retry
        </button>
      </div>
    );
  }

  const { kpis } = data;
  const cards = [
    {
      label: "Paid Revenue",
      value: formatINR(kpis.totalRevenue),
      sub: `COD: ${formatINR(kpis.codPendingRevenue)}`,
      icon: IndianRupee,
      to: "/payments",
    },
    {
      label: "Orders",
      value: String(kpis.totalOrders),
      sub: `${kpis.pendingOrders} pending`,
      icon: Package,
      to: "/orders",
    },
    {
      label: "Products",
      value: String(kpis.activeProducts),
      sub: `${kpis.totalCustomers} customers`,
      icon: ShoppingBag,
      to: "/products",
    },
    {
      label: "Stock Alerts",
      value: String(kpis.lowStockVariants + kpis.outOfStockVariants),
      sub: `${kpis.outOfStockVariants} out · ${kpis.lowStockVariants} low`,
      icon: AlertTriangle,
      to: "/inventory",
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="label-caps text-olive">Dashboard</p>
          <h1 className="mt-0.5 text-[1.4rem] font-semibold text-charcoal sm:text-[1.65rem]">
            Store Overview
          </h1>
        </div>
        <button
          type="button"
          onClick={reload}
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-border bg-surface px-3 text-[0.72rem] font-medium uppercase tracking-[0.1em] text-charcoal hover:border-charcoal"
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {/* KPI Cards — compact 2×2 on mobile, 4-col on desktop */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {cards.map(({ label, value, sub, icon: Icon, to }) => (
          <Link
            key={label}
            to={to}
            className="group min-w-0 border border-border bg-surface p-3.5 transition-colors hover:border-charcoal sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="label-caps truncate text-muted">{label}</span>
              <Icon size={15} strokeWidth={1.6} className="shrink-0 text-olive" />
            </div>
            <p className="mt-2.5 truncate font-display text-[1.35rem] font-semibold leading-none text-charcoal tabular-nums sm:mt-3 sm:text-[1.75rem]">
              {value}
            </p>
            <p className="mt-1.5 truncate text-[0.7rem] text-muted sm:mt-2 sm:text-[0.76rem]">
              {sub}
            </p>
          </Link>
        ))}
      </div>

      {/* 14-Day Revenue Chart */}
      <div className="border border-border bg-surface p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4">
          <div>
            <p className="label-caps text-muted">Sales Trend</p>
            <h2 className="text-[1rem] font-semibold text-charcoal sm:text-[1.1rem]">
              Last 14 Days Revenue (INR)
            </h2>
          </div>
          <Link
            to="/users"
            className="inline-flex items-center gap-1 text-[0.74rem] font-medium text-olive hover:text-charcoal"
          >
            <Users size={13} /> {kpis.totalCustomers} Customers
          </Link>
        </div>

        <div className="h-52 w-full sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.salesChart} margin={{ top: 4, right: 4, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#DDDCD5" vertical={false} />
              <XAxis
                dataKey="label"
                interval="preserveStartEnd"
                minTickGap={18}
                tick={{ fontSize: 10, fill: "#73756F" }}
                axisLine={{ stroke: "#DDDCD5" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#73756F" }}
                axisLine={false}
                tickLine={false}
                width={48}
                tickFormatter={(v: number) => (v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`)}
              />
              <Tooltip
                formatter={(value) => [formatINR(Number(value ?? 0)), "Revenue"]}
                contentStyle={{
                  border: "1px solid #DDDCD5",
                  backgroundColor: "#FFFFFF",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="revenue" fill="#49604A" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Orders + Low Stock Alerts */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-12">
        <div className="border border-border bg-surface p-4 sm:p-5 xl:col-span-7">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-[1rem] font-semibold text-charcoal sm:text-[1.05rem]">
              Recent Orders
            </h2>
            <Link
              to="/orders"
              className="inline-flex items-center gap-1 text-[0.74rem] font-medium text-olive hover:text-charcoal"
            >
              View all <ArrowRight size={13} />
            </Link>
          </div>

          {data.recentOrders.length === 0 ? (
            <p className="py-8 text-center text-[0.84rem] text-muted">
              No orders placed yet.
            </p>
          ) : (
            <>
              {/* Mobile cards */}
              <div className="space-y-2.5 md:hidden">
                {data.recentOrders.map((order) => (
                  <Link
                    key={order.id}
                    to={`/orders/${order.id}`}
                    className="block border border-border bg-ivory/35 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[0.82rem] font-semibold text-charcoal">
                        {order.orderNumber}
                      </span>
                      <span className="text-[0.84rem] font-semibold tabular-nums text-charcoal">
                        {formatINR(order.totalAmount)}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="truncate text-[0.76rem] text-muted">
                        {order.customer.name}
                      </span>
                      <OrderStatusBadge status={order.orderStatus} />
                    </div>
                  </Link>
                ))}
              </div>

              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-[0.82rem]">
                  <thead>
                    <tr className="border-b border-border text-[0.62rem] uppercase tracking-[0.1em] text-muted">
                      <th className="py-2 pr-3 font-semibold">Order</th>
                      <th className="py-2 pr-3 font-semibold">Customer</th>
                      <th className="py-2 pr-3 font-semibold">Status</th>
                      <th className="py-2 text-right font-semibold">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {data.recentOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-ivory/40">
                        <td className="py-2.5 pr-3 font-medium">
                          <Link
                            to={`/orders/${order.id}`}
                            className="text-charcoal hover:text-olive"
                          >
                            {order.orderNumber}
                          </Link>
                        </td>
                        <td className="py-2.5 pr-3 text-muted">
                          {order.customer.name}
                        </td>
                        <td className="py-2.5 pr-3">
                          <OrderStatusBadge status={order.orderStatus} />
                        </td>
                        <td className="py-2.5 text-right font-medium tabular-nums">
                          {formatINR(order.totalAmount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <div className="border border-border bg-surface p-4 sm:p-5 xl:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-[1rem] font-semibold text-charcoal sm:text-[1.05rem]">
              Low-Stock Variants
            </h2>
            <Link
              to="/inventory"
              className="inline-flex items-center gap-1 text-[0.74rem] font-medium text-olive hover:text-charcoal"
            >
              Restock <ArrowRight size={13} />
            </Link>
          </div>

          {data.lowStockAlerts.length === 0 ? (
            <p className="py-8 text-center text-[0.84rem] text-muted">
              All variants are well stocked.
            </p>
          ) : (
            <ul className="divide-y divide-border/70">
              {data.lowStockAlerts.map((v) => (
                <li
                  key={`${v.productId}:${v.variantId}`}
                  className="flex items-center gap-3 py-2.5"
                >
                  <img
                    src={resolveImageUrl(v.thumbnail)}
                    alt=""
                    className="h-11 w-9 shrink-0 bg-ivory-soft object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.82rem] font-medium text-charcoal">
                      {v.productTitle}
                    </p>
                    <p className="truncate text-[0.72rem] text-muted">
                      {[v.color, v.size].filter(Boolean).join(" · ")} ·{" "}
                      {v.variantSku}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 text-[0.68rem] font-semibold tabular-nums ${
                      v.stock === 0
                        ? "bg-error/12 text-error"
                        : "bg-ivory text-charcoal"
                    }`}
                  >
                    {v.stock === 0 ? "OUT" : `${v.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PaymentStatusBadge } from "../components/StatusBadge";
import { api, extractApiError, formatINR } from "../lib/api";
import type { AdminPayment } from "../types/admin.types";

export function Payments() {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [total, setTotal] = useState(0);
  const [method, setMethod] = useState("");
  const [status, setStatus] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const params: Record<string, string | number> = { limit: 30 };
    if (method) params.method = method;
    if (status) params.status = status;

    api
      .get<{ payments: AdminPayment[]; total: number }>("/admin/payments", {
        params,
      })
      .then(({ data }) => {
        if (!active) return;
        setPayments(data.payments);
        setTotal(data.total);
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
  }, [method, status]);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div>
        <p className="label-caps text-olive">Audit Log</p>
        <h1 className="mt-0.5 text-[1.4rem] font-semibold text-charcoal sm:text-[1.65rem]">
          Payments ({total})
        </h1>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
        <select
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          className="min-h-[38px] border border-border bg-surface px-3 text-[0.82rem] focus:border-olive focus:outline-none"
        >
          <option value="">All Methods</option>
          <option value="COD">COD</option>
          <option value="RAZORPAY">Razorpay</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="min-h-[38px] border border-border bg-surface px-3 text-[0.82rem] focus:border-olive focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="pending">pending</option>
          <option value="paid">paid</option>
          <option value="failed">failed</option>
          <option value="cancelled">cancelled</option>
        </select>
      </div>

      {error && (
        <p role="alert" className="border-l-2 border-error bg-error/8 px-4 py-2.5 text-[0.82rem] text-error">
          {error}
        </p>
      )}

      {/* Mobile Cards */}
      <div className="space-y-2.5 md:hidden">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="skeleton-shimmer h-24 border border-border" />
          ))
        ) : payments.length === 0 ? (
          <div className="border border-border bg-surface px-4 py-10 text-center text-[0.84rem] text-muted">
            No payment records found.
          </div>
        ) : (
          payments.map((p) => (
            <div key={p.id} className="border border-border bg-surface p-3.5 text-[0.82rem]">
              <div className="flex items-start justify-between gap-2">
                {p.orderId ? (
                  <Link
                    to={`/orders/${p.orderId}`}
                    className="font-semibold text-charcoal hover:text-olive"
                  >
                    {p.orderNumber}
                  </Link>
                ) : (
                  <span className="font-semibold">{p.orderNumber}</span>
                )}
                <span className="font-display text-[0.98rem] font-semibold tabular-nums text-charcoal">
                  {formatINR(p.amount)}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[0.76rem] text-muted">
                  {p.method} · {p.source} · {p.signatureVerified ? "Verified" : "Unverified"}
                </span>
                <PaymentStatusBadge status={p.status} />
              </div>
              {p.razorpayPaymentId && (
                <p className="mt-1.5 break-all font-mono text-[0.7rem] text-muted">
                  {p.razorpayPaymentId}
                </p>
              )}
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto border border-border bg-surface md:block">
        <table className="w-full min-w-[780px] text-left text-[0.82rem]">
          <thead className="border-b border-border bg-ivory/60 text-[0.62rem] uppercase tracking-[0.11em] text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Order</th>
              <th className="px-3 py-3 font-semibold">Method</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-3 py-3 font-semibold">Amount</th>
              <th className="px-3 py-3 font-semibold">Source</th>
              <th className="px-3 py-3 font-semibold">Verified</th>
              <th className="px-4 py-3 font-semibold">Payment ID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx}>
                  <td colSpan={7} className="px-4 py-3">
                    <div className="skeleton-shimmer h-9 w-full" />
                  </td>
                </tr>
              ))
            ) : payments.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted">
                  No payment records found.
                </td>
              </tr>
            ) : (
              payments.map((p) => (
                <tr key={p.id} className="hover:bg-ivory/35">
                  <td className="px-4 py-3 font-medium">
                    {p.orderId ? (
                      <Link
                        to={`/orders/${p.orderId}`}
                        className="text-charcoal hover:text-olive"
                      >
                        {p.orderNumber}
                      </Link>
                    ) : (
                      p.orderNumber
                    )}
                  </td>
                  <td className="px-3 py-3">{p.method}</td>
                  <td className="px-3 py-3">
                    <PaymentStatusBadge status={p.status} />
                  </td>
                  <td className="px-3 py-3 font-medium tabular-nums">
                    {formatINR(p.amount)}
                  </td>
                  <td className="px-3 py-3 text-muted">{p.source}</td>
                  <td className="px-3 py-3">
                    {p.signatureVerified ? "Yes" : "—"}
                  </td>
                  <td className="px-4 py-3 font-mono text-[0.72rem] text-muted">
                    {p.razorpayPaymentId ?? "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

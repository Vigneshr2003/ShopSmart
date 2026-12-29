import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { api, extractApiError, formatINR } from "../lib/api";
import type { AdminUser } from "../types/admin.types";

export function Users() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const params: Record<string, string | number> = { limit: 30 };
    if (search.trim()) params.search = search.trim();

    api
      .get<{ users: AdminUser[]; total: number }>("/admin/users", { params })
      .then(({ data }) => {
        if (!active) return;
        setUsers(data.users);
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
  }, [search]);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div>
        <p className="label-caps text-olive">Directory</p>
        <h1 className="mt-0.5 text-[1.4rem] font-semibold text-charcoal sm:text-[1.65rem]">
          Customers &amp; Users ({total})
        </h1>
      </div>

      <div className="relative max-w-sm">
        <Search
          size={15}
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or email..."
          className="w-full border border-border bg-surface py-2 pr-3 pl-9 text-[0.84rem] focus:border-olive focus:outline-none"
        />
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
        ) : users.length === 0 ? (
          <div className="border border-border bg-surface px-4 py-10 text-center text-[0.84rem] text-muted">
            No users found.
          </div>
        ) : (
          users.map((u) => (
            <div key={u.id} className="border border-border bg-surface p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium text-charcoal">{u.name}</p>
                  <p className="truncate text-[0.76rem] text-muted">{u.email}</p>
                </div>
                <span
                  className={`shrink-0 border px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.08em] ${
                    u.role === "admin"
                      ? "border-charcoal bg-charcoal text-ivory"
                      : "border-border bg-ivory text-charcoal"
                  }`}
                >
                  {u.role}
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-border/70 pt-2 text-[0.76rem] text-muted">
                <span>
                  {u.orderCount} order{u.orderCount === 1 ? "" : "s"} ·{" "}
                  <strong className="font-medium text-charcoal tabular-nums">
                    {formatINR(u.totalSpent)}
                  </strong>
                </span>
                <span>
                  {new Date(u.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto border border-border bg-surface md:block">
        <table className="w-full min-w-[700px] text-left text-[0.84rem]">
          <thead className="border-b border-border bg-ivory/60 text-[0.62rem] uppercase tracking-[0.11em] text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-3 py-3 font-semibold">Email</th>
              <th className="px-3 py-3 font-semibold">Role</th>
              <th className="px-3 py-3 font-semibold">Orders</th>
              <th className="px-3 py-3 font-semibold">Total Spent</th>
              <th className="px-4 py-3 font-semibold">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx}>
                  <td colSpan={6} className="px-4 py-3">
                    <div className="skeleton-shimmer h-9 w-full" />
                  </td>
                </tr>
              ))
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-muted">
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="hover:bg-ivory/35">
                  <td className="px-4 py-3 font-medium text-charcoal">{u.name}</td>
                  <td className="px-3 py-3 text-muted">{u.email}</td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.08em] ${
                        u.role === "admin"
                          ? "border-charcoal bg-charcoal text-ivory"
                          : "border-border bg-ivory text-charcoal"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-3 py-3 tabular-nums">{u.orderCount}</td>
                  <td className="px-3 py-3 font-medium tabular-nums">
                    {formatINR(u.totalSpent)}
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {new Date(u.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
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

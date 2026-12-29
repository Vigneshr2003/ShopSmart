import { useCallback, useEffect, useState } from "react";
import { Check, Loader2, RefreshCw, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { api, extractApiError, resolveImageUrl } from "../lib/api";
import type { LowStockVariant } from "../types/admin.types";

export function Inventory() {
  const [variants, setVariants] = useState<LowStockVariant[]>([]);
  const [threshold, setThreshold] = useState(5);
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [savedKey, setSavedKey] = useState<string | null>(null);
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
    const params: Record<string, string | number> = { threshold };
    if (search.trim()) params.search = search.trim();

    api
      .get<{ variants: LowStockVariant[] }>("/admin/inventory/low-stock", {
        params,
      })
      .then(({ data }) => {
        if (!active) return;
        setVariants(data.variants);
        const nextDrafts: Record<string, string> = {};
        for (const v of data.variants) {
          nextDrafts[`${v.productId}:${v.variantId}`] = String(v.stock);
        }
        setDrafts(nextDrafts);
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
  }, [threshold, search, tick]);

  const handleSave = async (item: LowStockVariant) => {
    const key = `${item.productId}:${item.variantId}`;
    const parsedStock = Math.max(0, Number.parseInt(drafts[key] ?? "0", 10) || 0);
    setBusyKey(key);
    setError(null);
    setSavedKey(null);
    try {
      await api.patch("/admin/inventory/variant", {
        productId: item.productId,
        variantId: item.variantId,
        stock: parsedStock,
      });
      setSavedKey(key);
      setVariants((prev) =>
        prev
          .map((v) =>
            v.productId === item.productId && v.variantId === item.variantId
              ? { ...v, stock: parsedStock }
              : v,
          )
          .filter((v) => v.stock <= threshold),
      );
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div>
        <p className="label-caps text-olive">Restock Desk</p>
        <h1 className="mt-0.5 text-[1.4rem] font-semibold text-charcoal sm:text-[1.65rem]">
          Inventory Alerts ({variants.length})
        </h1>
      </div>

      <div className="space-y-2.5 border border-border bg-surface p-3 sm:flex sm:items-center sm:gap-3 sm:space-y-0 sm:p-3.5">
        <div className="relative flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by product, SKU, colour..."
            className="w-full border border-border bg-ivory/40 py-2 pr-3 pl-9 text-[0.84rem] focus:border-olive focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-2 sm:justify-start">
          <label className="flex flex-1 items-center gap-2 text-[0.8rem] text-muted sm:flex-none">
            Stock ≤
            <select
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="min-h-[38px] flex-1 border border-border bg-surface px-2.5 text-charcoal focus:border-olive focus:outline-none sm:flex-none"
            >
              <option value={0}>0 (Out only)</option>
              <option value={3}>3</option>
              <option value={5}>5</option>
              <option value={10}>10</option>
            </select>
          </label>

          <button
            type="button"
            onClick={reload}
            aria-label="Refresh alerts"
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
      <div className="space-y-2.5 md:hidden">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="skeleton-shimmer h-28 border border-border" />
          ))
        ) : variants.length === 0 ? (
          <div className="border border-border bg-surface px-4 py-10 text-center text-[0.84rem] text-muted">
            No variants at or below stock {threshold}.
          </div>
        ) : (
          variants.map((item) => {
            const key = `${item.productId}:${item.variantId}`;
            const busy = busyKey === key;
            return (
              <div key={key} className="border border-border bg-surface p-3.5">
                <div className="flex items-start gap-3">
                  <img
                    src={resolveImageUrl(item.thumbnail)}
                    alt=""
                    className="h-14 w-11 shrink-0 bg-ivory-soft object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/products/${item.productId}/edit`}
                      className="line-clamp-1 font-medium text-charcoal hover:text-olive"
                    >
                      {item.productTitle}
                    </Link>
                    <p className="truncate font-mono text-[0.7rem] text-muted">
                      {item.variantSku}
                    </p>
                    <p className="mt-0.5 text-[0.74rem] text-muted">
                      {[item.color, item.size].filter(Boolean).join(" / ") || "Default"}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 text-[0.68rem] font-semibold tabular-nums ${
                      item.stock === 0
                        ? "bg-error/12 text-error"
                        : "bg-ivory text-charcoal"
                    }`}
                  >
                    {item.stock === 0 ? "OUT" : item.stock}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2 border-t border-border/70 pt-2.5">
                  <input
                    type="number"
                    min={0}
                    value={drafts[key] ?? String(item.stock)}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    aria-label={`New stock for ${item.variantSku}`}
                    className="min-h-[38px] flex-1 border border-border px-3 text-[0.84rem] tabular-nums focus:border-olive focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleSave(item)}
                    className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 bg-charcoal px-4 text-[0.72rem] font-medium uppercase tracking-[0.08em] text-ivory hover:bg-olive disabled:opacity-50"
                  >
                    {busy ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : savedKey === key ? (
                      <Check size={13} />
                    ) : null}
                    Save
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto border border-border bg-surface md:block">
        <table className="w-full min-w-[740px] text-left text-[0.84rem]">
          <thead className="border-b border-border bg-ivory/60 text-[0.62rem] uppercase tracking-[0.11em] text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Product</th>
              <th className="px-3 py-3 font-semibold">Variant SKU</th>
              <th className="px-3 py-3 font-semibold">Colour / Size</th>
              <th className="px-3 py-3 font-semibold">Current</th>
              <th className="px-4 py-3 text-right font-semibold">Update Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx}>
                  <td colSpan={5} className="px-4 py-3">
                    <div className="skeleton-shimmer h-10 w-full" />
                  </td>
                </tr>
              ))
            ) : variants.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-muted">
                  No variants at or below stock {threshold}.
                </td>
              </tr>
            ) : (
              variants.map((item) => {
                const key = `${item.productId}:${item.variantId}`;
                const busy = busyKey === key;
                return (
                  <tr key={key} className="hover:bg-ivory/35">
                    <td className="px-4 py-2.5">
                      <Link
                        to={`/products/${item.productId}/edit`}
                        className="flex items-center gap-3 hover:text-olive"
                      >
                        <img
                          src={resolveImageUrl(item.thumbnail)}
                          alt=""
                          className="h-10 w-8 shrink-0 bg-ivory-soft object-cover"
                        />
                        <span className="truncate font-medium">
                          {item.productTitle}
                        </span>
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[0.76rem] text-muted">
                      {item.variantSku}
                    </td>
                    <td className="px-3 py-2.5 text-muted">
                      {[item.color, item.size].filter(Boolean).join(" / ") || "Default"}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`px-2 py-0.5 text-[0.68rem] font-semibold tabular-nums ${
                          item.stock === 0
                            ? "bg-error/12 text-error"
                            : "bg-ivory text-charcoal"
                        }`}
                      >
                        {item.stock === 0 ? "OUT" : item.stock}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          value={drafts[key] ?? String(item.stock)}
                          onChange={(e) =>
                            setDrafts((prev) => ({ ...prev, [key]: e.target.value }))
                          }
                          className="w-20 border border-border px-2 py-1 text-right text-[0.82rem] tabular-nums focus:border-olive focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleSave(item)}
                          className="inline-flex h-8 cursor-pointer items-center gap-1 bg-charcoal px-3 text-[0.7rem] font-medium uppercase tracking-[0.08em] text-ivory hover:bg-olive disabled:opacity-50"
                        >
                          {busy ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : savedKey === key ? (
                            <Check size={12} />
                          ) : null}
                          Save
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

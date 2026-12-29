import { useCallback, useEffect, useState } from "react";
import {
  Archive,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react";
import { Link } from "react-router-dom";
import { api, extractApiError, formatINR, resolveImageUrl } from "../lib/api";
import type { Product } from "../types/admin.types";

interface ProductsResponse {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
}

export function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("");
  const [status, setStatus] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setTick((p) => p + 1);
  }, []);

  useEffect(() => {
    let active = true;
    const params: Record<string, string | number> = { page, limit: 15, status };
    if (search.trim()) params.search = search.trim();
    if (gender) params.gender = gender;

    api
      .get<ProductsResponse>("/admin/products", { params })
      .then(({ data }) => {
        if (!active) return;
        setProducts(data.products);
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
  }, [page, search, gender, status, tick]);

  const toggleStatus = async (product: Product) => {
    if (busyId) return;
    setBusyId(product.id);
    try {
      const { data } = await api.patch<{ product: Product }>(
        `/admin/products/${product.id}/status`,
        { isActive: !product.isActive },
      );
      setProducts((prev) =>
        prev.map((item) => (item.id === product.id ? data.product : item)),
      );
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="label-caps text-olive">Catalog</p>
          <h1 className="mt-0.5 text-[1.4rem] font-semibold text-charcoal sm:text-[1.65rem]">
            Products ({total})
          </h1>
        </div>

        <Link
          to="/products/new"
          className="inline-flex min-h-[40px] items-center gap-1.5 bg-charcoal px-4 text-[0.72rem] font-medium uppercase tracking-[0.1em] text-ivory transition-colors hover:bg-olive"
        >
          <Plus size={15} /> Add Product
        </Link>
      </div>

      {/* Responsive Filters */}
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
            placeholder="Search title, SKU, brand..."
            className="w-full border border-border bg-ivory/40 py-2 pr-3 pl-9 text-[0.84rem] focus:border-olive focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-[1fr_1fr_auto] gap-2 sm:flex sm:items-center">
          <select
            value={gender}
            onChange={(e) => {
              setPage(1);
              setGender(e.target.value);
            }}
            className="min-h-[38px] border border-border bg-surface px-2.5 text-[0.8rem] focus:border-olive focus:outline-none"
          >
            <option value="">All Depts</option>
            <option value="men">Men</option>
            <option value="women">Women</option>
            <option value="unisex">Unisex</option>
          </select>

          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            className="min-h-[38px] border border-border bg-surface px-2.5 text-[0.8rem] focus:border-olive focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Archived</option>
          </select>

          <button
            type="button"
            onClick={reload}
            aria-label="Refresh products"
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
            <div key={idx} className="skeleton-shimmer h-32 border border-border" />
          ))
        ) : products.length === 0 ? (
          <div className="border border-border bg-surface px-4 py-10 text-center text-[0.84rem] text-muted">
            No products matched your filters.
          </div>
        ) : (
          products.map((product) => (
            <div key={product.id} className="border border-border bg-surface p-3.5">
              <div className="flex gap-3">
                <img
                  src={resolveImageUrl(product.thumbnail)}
                  alt=""
                  className="h-20 w-16 shrink-0 bg-ivory-soft object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="line-clamp-2 text-[0.86rem] font-medium leading-snug text-charcoal">
                      {product.title}
                    </p>
                    <span
                      className={`shrink-0 border px-1.5 py-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.06em] ${
                        product.isActive
                          ? "border-emerald/35 bg-emerald/12 text-emerald"
                          : "border-border bg-ivory text-muted"
                      }`}
                    >
                      {product.isActive ? "Active" : "Archived"}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[0.72rem] text-muted">
                    {product.brand} · {product.sku}
                  </p>
                  <p className="mt-1 text-[0.74rem] capitalize text-muted">
                    {product.gender} / {product.subcategory} ·{" "}
                    <strong className="font-medium text-charcoal">
                      {product.stock}
                    </strong>{" "}
                    stock ({product.variants.length} var.)
                  </p>
                  <p className="mt-1 font-display text-[0.94rem] font-semibold tabular-nums text-charcoal">
                    {formatINR(product.salePrice)}
                    {product.discountPercentage > 0 && (
                      <span className="ml-1.5 font-sans text-[0.72rem] font-normal text-muted line-through">
                        {formatINR(product.price)}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border/70 pt-2.5">
                <Link
                  to={`/products/${product.id}/edit`}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 border border-border text-[0.74rem] font-medium text-charcoal hover:border-charcoal"
                >
                  <Pencil size={13} /> Edit
                </Link>
                <button
                  type="button"
                  disabled={busyId === product.id}
                  onClick={() => void toggleStatus(product)}
                  className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 border border-border text-[0.74rem] font-medium text-muted hover:border-charcoal hover:text-charcoal disabled:opacity-50"
                >
                  {busyId === product.id ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : product.isActive ? (
                    <Archive size={13} />
                  ) : (
                    <CheckCircle2 size={13} />
                  )}
                  {product.isActive ? "Archive" : "Activate"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto border border-border bg-surface md:block">
        <table className="w-full min-w-[760px] text-left text-[0.84rem]">
          <thead className="border-b border-border bg-ivory/60 text-[0.62rem] uppercase tracking-[0.11em] text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Product</th>
              <th className="px-3 py-3 font-semibold">Department</th>
              <th className="px-3 py-3 font-semibold">Price</th>
              <th className="px-3 py-3 font-semibold">Variants / Stock</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx}>
                  <td colSpan={6} className="px-4 py-3">
                    <div className="skeleton-shimmer h-10 w-full" />
                  </td>
                </tr>
              ))
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-muted">
                  No products matched your filters.
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id} className="hover:bg-ivory/35">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={resolveImageUrl(product.thumbnail)}
                        alt=""
                        className="h-12 w-10 shrink-0 bg-ivory-soft object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-charcoal">
                          {product.title}
                        </p>
                        <p className="truncate text-[0.72rem] text-muted">
                          {product.brand} · {product.sku}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 capitalize text-muted">
                    {product.gender} / {product.subcategory}
                  </td>
                  <td className="px-3 py-3 tabular-nums">
                    <span className="font-medium text-charcoal">
                      {formatINR(product.salePrice)}
                    </span>
                    {product.discountPercentage > 0 && (
                      <span className="ml-1.5 text-[0.72rem] text-muted line-through">
                        {formatINR(product.price)}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3 tabular-nums">
                    <span className="font-medium text-charcoal">
                      {product.stock}
                    </span>{" "}
                    <span className="text-[0.74rem] text-muted">
                      ({product.variants.length} var.)
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex border px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.08em] ${
                        product.isActive
                          ? "border-emerald/35 bg-emerald/12 text-emerald"
                          : "border-border bg-ivory text-muted"
                      }`}
                    >
                      {product.isActive ? "Active" : "Archived"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        to={`/products/${product.id}/edit`}
                        className="inline-flex items-center gap-1 border border-border px-2.5 py-1 text-[0.72rem] font-medium hover:border-charcoal"
                      >
                        <Pencil size={12} /> Edit
                      </Link>
                      <button
                        type="button"
                        disabled={busyId === product.id}
                        onClick={() => void toggleStatus(product)}
                        className="inline-flex cursor-pointer items-center gap-1 border border-border px-2.5 py-1 text-[0.72rem] font-medium text-muted hover:border-charcoal hover:text-charcoal disabled:opacity-50"
                      >
                        {busyId === product.id ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : product.isActive ? (
                          <Archive size={12} />
                        ) : (
                          <CheckCircle2 size={12} />
                        )}
                        {product.isActive ? "Archive" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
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
              className="min-h-[38px] cursor-pointer border border-border bg-surface px-3.5 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="min-h-[38px] cursor-pointer border border-border bg-surface px-3.5 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

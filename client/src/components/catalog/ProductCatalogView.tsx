import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw, Search as SearchIcon } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useProducts } from "../../hooks/useProducts";
import type {
  ProductCategory,
  ProductSortOption,
  ProductSubcategory,
} from "../../types/product.types";
import { ProductCard } from "../common/ProductCard";
import { ProductGridSkeleton } from "../common/Skeleton";

interface ProductCatalogViewProps {
  readonly gender?: "men" | "women";
  readonly category?: ProductCategory;
  readonly subcategory?: ProductSubcategory;
  readonly featured?: boolean;
  readonly trending?: boolean;
  readonly newArrival?: boolean;
  readonly showGenderFilter?: boolean;
  readonly pageSize?: number;
}

const SORT_CHOICES: readonly { value: ProductSortOption; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Highest Rated" },
] as const;

const VALID_SORTS = new Set<string>(SORT_CHOICES.map((s) => s.value));

/**
 * Reusable MongoDB-backed catalog view powering Men, Women, CategoryListing, and Search.
 * All search, sort, gender filtering, and pagination happen on the Express API.
 */
export function ProductCatalogView({
  gender,
  category,
  subcategory,
  featured,
  trending,
  newArrival,
  showGenderFilter = false,
  pageSize = 12,
}: ProductCatalogViewProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get("q") ?? "";
  const urlSortRaw = searchParams.get("sort") ?? "newest";
  const urlSort: ProductSortOption = VALID_SORTS.has(urlSortRaw)
    ? (urlSortRaw as ProductSortOption)
    : "newest";
  const urlPageRaw = Number(searchParams.get("page") ?? "1");
  const urlPage = Number.isInteger(urlPageRaw) && urlPageRaw > 0 ? urlPageRaw : 1;
  const urlGenderParam = searchParams.get("gender");
  const activeGender: "men" | "women" | undefined =
    gender ??
    (urlGenderParam === "men" || urlGenderParam === "women"
      ? urlGenderParam
      : undefined);

  const [searchDraft, setSearchDraft] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);

  // Sync draft input cleanly when URL query changes from navigation (e.g. SearchOverlay).
  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setSearchDraft(urlQuery);
  }

  // Debounce backend search & automatically reset page to 1 when query changes.
  useEffect(() => {
    const trimmedDraft = searchDraft.trim();
    if (trimmedDraft === urlQuery.trim()) {
      return;
    }

    const timerId = window.setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (trimmedDraft) {
        next.set("q", trimmedDraft);
      } else {
        next.delete("q");
      }
      next.delete("page");
      setSearchParams(next, { replace: true });
    }, 320);

    return () => window.clearTimeout(timerId);
  }, [searchDraft, urlQuery, searchParams, setSearchParams]);

  const updateParam = (key: string, value: string | undefined) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== "page") {
      next.delete("page");
    }
    setSearchParams(next, { replace: true });
  };

  const { products, total, page, totalPages, isLoading, error, refetch } =
    useProducts({
      gender: activeGender,
      category,
      subcategory,
      search: urlQuery,
      sort: urlSort,
      page: urlPage,
      limit: pageSize,
      featured,
      trending,
      newArrival,
    });

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages) {
      return;
    }
    updateParam("page", nextPage === 1 ? undefined : String(nextPage));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      {/* Filter, Search & Sort Toolbar */}
      <div className="mb-5 flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:items-end">
          {/* Search Input */}
          <div className="relative w-full sm:max-w-xs">
            <label
              htmlFor="catalog-search"
              className="editorial-label mb-1.5 block text-[0.62rem] text-muted"
            >
              Search
            </label>
            <SearchIcon
              size={15}
              strokeWidth={1.6}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2.5 left-0 text-muted"
            />
            <input
              id="catalog-search"
              type="search"
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
              placeholder="Search title, brand..."
              className="w-full border-b border-border bg-transparent py-2 pl-6 text-[0.9rem] text-charcoal placeholder:text-muted/60 transition-colors focus:border-olive focus:outline-none"
            />
          </div>

          {/* Optional Department Switch on /search */}
          {showGenderFilter && (
            <div className="inline-flex border border-border bg-surface p-1">
              {(
                [
                  { label: "All", value: undefined },
                  { label: "Men", value: "men" },
                  { label: "Women", value: "women" },
                ] as const
              ).map((option) => {
                const isActive = activeGender === option.value;
                return (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => updateParam("gender", option.value)}
                    className={`min-h-[34px] cursor-pointer px-4 text-[0.72rem] font-medium uppercase tracking-[0.1em] transition-colors ${
                      isActive
                        ? "bg-charcoal text-ivory"
                        : "text-charcoal hover:text-olive"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Result Count & Sort Dropdown */}
        <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
          <p className="text-[0.82rem] text-muted tabular-nums">
            {isLoading
              ? "Loading..."
              : `${total} product${total === 1 ? "" : "s"}`}
          </p>

          <div className="flex items-center gap-2">
            <label
              htmlFor="catalog-sort"
              className="editorial-label text-[0.62rem] text-muted"
            >
              Sort
            </label>
            <select
              id="catalog-sort"
              value={urlSort}
              onChange={(event) =>
                updateParam(
                  "sort",
                  event.target.value === "newest"
                    ? undefined
                    : event.target.value,
                )
              }
              className="min-h-[38px] cursor-pointer border border-border bg-surface px-3 text-[0.82rem] text-charcoal focus:border-olive focus:outline-none"
            >
              {SORT_CHOICES.map((choice) => (
                <option key={choice.value} value={choice.value}>
                  {choice.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Loading Skeleton Grid */}
      {isLoading && (
        <ProductGridSkeleton
          count={Math.min(pageSize, 10)}
          className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-5 lg:gap-x-5"
        />
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div
          role="alert"
          className="border border-error/30 bg-surface px-6 py-12 text-center"
        >
          <p className="font-display text-[1.35rem] font-semibold text-charcoal">
            Couldn&apos;t load products
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-[0.9rem] text-muted">
            {error}
          </p>
          <button
            type="button"
            onClick={refetch}
            className="mt-5 inline-flex min-h-[42px] cursor-pointer items-center gap-2 bg-charcoal px-5 text-[0.76rem] font-medium uppercase tracking-[0.1em] text-ivory transition-colors hover:bg-olive"
          >
            <RefreshCw size={14} strokeWidth={1.7} />
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && products.length === 0 && (
        <div className="border border-border bg-surface px-6 py-14 text-center">
          <p className="font-display text-[1.4rem] font-semibold text-charcoal">
            No products found
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-[0.9rem] text-muted">
            Try adjusting your search keywords or clearing filters.
          </p>
          {(urlQuery || showGenderFilter) && (
            <button
              type="button"
              onClick={() => {
                setSearchDraft("");
                setSearchParams({}, { replace: true });
              }}
              className="mt-5 inline-flex min-h-[42px] cursor-pointer items-center border border-charcoal px-5 text-[0.76rem] font-medium uppercase tracking-[0.1em] text-charcoal transition-colors hover:bg-charcoal hover:text-ivory"
            >
              Clear Filters
            </button>
          )}
        </div>
      )}

      {/* Live Product Grid */}
      {!isLoading && !error && products.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-5 lg:gap-x-5 lg:gap-y-7">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <nav
              aria-label="Product pagination"
              className="mt-10 flex items-center justify-center gap-2 border-t border-border pt-7"
            >
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => handlePageChange(page - 1)}
                aria-label="Previous page"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-border bg-surface text-charcoal transition-colors hover:border-charcoal hover:bg-charcoal hover:text-ivory disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft size={16} strokeWidth={1.6} />
              </button>

              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                const isActive = pageNum === page;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => handlePageChange(pageNum)}
                    aria-current={isActive ? "page" : undefined}
                    className={`inline-flex h-10 min-w-[40px] cursor-pointer items-center justify-center border px-3 text-[0.84rem] font-medium tabular-nums transition-colors ${
                      isActive
                        ? "border-charcoal bg-charcoal text-ivory"
                        : "border-border bg-surface text-charcoal hover:border-olive hover:text-olive"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => handlePageChange(page + 1)}
                aria-label="Next page"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-border bg-surface text-charcoal transition-colors hover:border-charcoal hover:bg-charcoal hover:text-ivory disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight size={16} strokeWidth={1.6} />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

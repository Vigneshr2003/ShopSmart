import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  ImageOff,
  RefreshCw,
  Search as SearchIcon,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { MOTION_EASE } from "../../config/motion";
import { useProducts } from "../../hooks/useProducts";
import { resolveImageUrl } from "../../lib/api";
import type {
  Product,
  ProductCategory,
  ProductSubcategory,
} from "../../types/product.types";
import { CategoryDirectorySkeleton } from "../common/Skeleton";

type DirectoryTab = "all" | "men" | "women";

interface CategoryCardConfig {
  readonly id: string;
  readonly department: "men" | "women";
  readonly category: ProductCategory;
  readonly categoryLabel: string;
  readonly subcategory: ProductSubcategory;
  readonly label: string;
  readonly to: string;
}

const MEN_CATEGORIES: readonly CategoryCardConfig[] = [
  {
    id: "men-shirts",
    department: "men",
    category: "clothing",
    categoryLabel: "Clothing",
    subcategory: "shirts",
    label: "Shirts",
    to: "/men/clothing/shirts",
  },
  {
    id: "men-t-shirts",
    department: "men",
    category: "clothing",
    categoryLabel: "Clothing",
    subcategory: "t-shirts",
    label: "T-shirts",
    to: "/men/clothing/t-shirts",
  },
  {
    id: "men-trousers",
    department: "men",
    category: "clothing",
    categoryLabel: "Clothing",
    subcategory: "trousers",
    label: "Trousers",
    to: "/men/clothing/trousers",
  },
  {
    id: "men-jeans",
    department: "men",
    category: "clothing",
    categoryLabel: "Clothing",
    subcategory: "jeans",
    label: "Jeans",
    to: "/men/clothing/jeans",
  },
  {
    id: "men-shoes",
    department: "men",
    category: "footwear",
    categoryLabel: "Footwear",
    subcategory: "shoes",
    label: "Shoes",
    to: "/men/footwear/shoes",
  },
  {
    id: "men-watches",
    department: "men",
    category: "accessories",
    categoryLabel: "Accessories",
    subcategory: "watches",
    label: "Watches",
    to: "/men/accessories/watches",
  },
  {
    id: "men-sunglasses",
    department: "men",
    category: "accessories",
    categoryLabel: "Accessories",
    subcategory: "sunglasses",
    label: "Sunglasses",
    to: "/men/accessories/sunglasses",
  },
];

const WOMEN_CATEGORIES: readonly CategoryCardConfig[] = [
  {
    id: "women-dresses",
    department: "women",
    category: "clothing",
    categoryLabel: "Clothing",
    subcategory: "dresses",
    label: "Dresses",
    to: "/women/clothing/dresses",
  },
  {
    id: "women-tops",
    department: "women",
    category: "clothing",
    categoryLabel: "Clothing",
    subcategory: "tops",
    label: "Tops",
    to: "/women/clothing/tops",
  },
  {
    id: "women-shirts",
    department: "women",
    category: "clothing",
    categoryLabel: "Clothing",
    subcategory: "shirts",
    label: "Shirts",
    to: "/women/clothing/shirts",
  },
  {
    id: "women-shoes",
    department: "women",
    category: "footwear",
    categoryLabel: "Footwear",
    subcategory: "shoes",
    label: "Shoes",
    to: "/women/footwear/shoes",
  },
  {
    id: "women-bags",
    department: "women",
    category: "accessories",
    categoryLabel: "Accessories",
    subcategory: "bags",
    label: "Bags",
    to: "/women/accessories/bags",
  },
  {
    id: "women-sunglasses",
    department: "women",
    category: "accessories",
    categoryLabel: "Accessories",
    subcategory: "sunglasses",
    label: "Sunglasses",
    to: "/women/accessories/sunglasses",
  },
];

const TAB_ITEMS: readonly { readonly id: DirectoryTab; readonly label: string }[] = [
  { id: "all", label: "All" },
  { id: "men", label: "Men" },
  { id: "women", label: "Women" },
];

interface ResolvedCategoryCard extends CategoryCardConfig {
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly count: number;
}

function resolveCategoryCards(
  configs: readonly CategoryCardConfig[],
  products: readonly Product[],
): ResolvedCategoryCard[] {
  return configs.map((config) => {
    const matching = products.filter(
      (product) =>
        (product.gender === config.department || product.gender === "unisex") &&
        product.category === config.category &&
        product.subcategory === config.subcategory,
    );

    const preferred =
      matching.find((product) => product.gender === config.department) ??
      matching[0];

    return {
      ...config,
      imageUrl: preferred ? resolveImageUrl(preferred.thumbnail) : "",
      imageAlt: preferred
        ? `${config.department === "men" ? "Men's" : "Women's"} ${config.label} — ${preferred.title}`
        : `${config.department === "men" ? "Men's" : "Women's"} ${config.label}`,
      count: matching.length,
    };
  });
}

function countByCategory(
  products: readonly Product[],
  department: "men" | "women",
  category: ProductCategory,
): number {
  return products.filter(
    (product) =>
      (product.gender === department || product.gender === "unisex") &&
      product.category === category,
  ).length;
}

function CategoryImageCard({
  card,
  index,
}: {
  readonly card: ResolvedCategoryCard;
  readonly index: number;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.04, 0.24),
        ease: MOTION_EASE.editorial,
      }}
    >
      <Link
        to={card.to}
        className="group flex h-full flex-col border border-border bg-surface transition-colors duration-200 hover:border-charcoal/45"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-charcoal/[0.04]">
          {card.imageUrl && !imageFailed ? (
            <img
              src={card.imageUrl}
              alt={card.imageAlt}
              loading="lazy"
              decoding="async"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-muted">
              <ImageOff size={20} strokeWidth={1.5} aria-hidden="true" />
              <span className="text-[0.68rem] uppercase tracking-[0.08em]">
                Preview unavailable
              </span>
            </div>
          )}

          <span
            aria-hidden="true"
            className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center border border-charcoal/10 bg-ivory/92 text-charcoal transition-all duration-200 group-hover:border-charcoal group-hover:bg-charcoal group-hover:text-ivory"
          >
            <ArrowUpRight
              size={14}
              strokeWidth={1.7}
              className="transition-transform duration-200 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]"
            />
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between px-3 py-2.5">
          <div>
            <p className="text-[0.62rem] font-medium uppercase tracking-[0.12em] text-muted">
              {card.categoryLabel}
            </p>
            <h3 className="mt-0.5 text-[0.9rem] font-medium leading-snug text-charcoal transition-colors duration-200 group-hover:text-olive">
              {card.label}
            </h3>
          </div>
          <p className="mt-1 text-[0.74rem] text-muted tabular-nums">
            {card.count} item{card.count === 1 ? "" : "s"}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}

function DepartmentSection({
  department,
  title,
  cards,
  products,
  gridClassName,
}: {
  readonly department: "men" | "women";
  readonly title: string;
  readonly cards: readonly ResolvedCategoryCard[];
  readonly products: readonly Product[];
  readonly gridClassName: string;
}) {
  const categoryLinks: readonly {
    readonly category: ProductCategory;
    readonly label: string;
    readonly count: number;
  }[] = [
    {
      category: "clothing",
      label: "All Clothing",
      count: countByCategory(products, department, "clothing"),
    },
    {
      category: "footwear",
      label: "All Footwear",
      count: countByCategory(products, department, "footwear"),
    },
    {
      category: "accessories",
      label: "All Accessories",
      count: countByCategory(products, department, "accessories"),
    },
  ];

  return (
    <section aria-labelledby={`directory-${department}-heading`}>
      <div className="mb-4 flex flex-col gap-3 border-b border-border pb-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="editorial-label text-[0.6rem] text-olive">
            {department === "men" ? "Department · Men" : "Department · Women"}
          </p>
          <h2
            id={`directory-${department}-heading`}
            className="mt-0.5 font-display text-[clamp(1.25rem,2vw,1.65rem)] font-semibold leading-tight tracking-[-0.02em] text-charcoal"
          >
            {title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {categoryLinks.map((item) => (
              <Link
                key={item.category}
                to={`/${department}/${item.category}`}
                className="inline-flex min-h-[30px] items-center gap-1 border border-border bg-surface px-2.5 text-[0.72rem] text-charcoal transition-colors duration-200 hover:border-charcoal hover:bg-charcoal hover:text-ivory"
              >
                <span>{item.label}</span>
                <span className="text-[0.68rem] opacity-65 tabular-nums">
                  ({item.count})
                </span>
              </Link>
            ))}
          </div>

          <Link
            to={`/${department}`}
            className="group inline-flex min-h-[30px] items-center gap-1 text-[0.74rem] font-medium uppercase tracking-[0.1em] text-charcoal transition-colors hover:text-olive"
          >
            <span>Explore {department === "men" ? "Men" : "Women"}</span>
            <ArrowRight
              size={13}
              strokeWidth={1.7}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>

      <div className={gridClassName}>
        {cards.map((card, idx) => (
          <CategoryImageCard key={card.id} card={card} index={idx} />
        ))}
      </div>
    </section>
  );
}

/**
 * Organized category directory displayed on /search ("View All Products")
 * when no keyword search or New Arrivals filter is active.
 * Dynamically pulls real category thumbnails and item counts from MongoDB.
 */
export function OrganizedCategoryDirectory() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchDraft, setSearchDraft] = useState("");

  const rawGender = searchParams.get("gender");
  const activeTab: DirectoryTab =
    rawGender === "men" || rawGender === "women" ? rawGender : "all";

  // Fetch both departments (each under the API's max limit=60) so counts and
  // thumbnails are always exact across All, Men, and Women with instant tab switches.
  const menQuery = useProducts({ gender: "men", limit: 60 });
  const womenQuery = useProducts({ gender: "women", limit: 60 });

  const isLoading = menQuery.isLoading || womenQuery.isLoading;
  const error = menQuery.error ?? womenQuery.error;

  const menCards = useMemo(
    () => resolveCategoryCards(MEN_CATEGORIES, menQuery.products),
    [menQuery.products],
  );
  const womenCards = useMemo(
    () => resolveCategoryCards(WOMEN_CATEGORIES, womenQuery.products),
    [womenQuery.products],
  );

  const handleTabChange = (tab: DirectoryTab) => {
    const next = new URLSearchParams(searchParams);
    if (tab === "all") {
      next.delete("gender");
    } else {
      next.set("gender", tab);
    }
    next.delete("page");
    setSearchParams(next, { replace: true });
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchDraft.trim();
    if (!trimmed) {
      return;
    }
    const next = new URLSearchParams(searchParams);
    next.set("q", trimmed);
    next.delete("page");
    setSearchParams(next);
  };

  const handleRetry = () => {
    menQuery.refetch();
    womenQuery.refetch();
  };

  return (
    <div>
      {/* Department Tabs + Quick Search Toolbar */}
      <div className="mb-6 flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div
          role="tablist"
          aria-label="Browse collections by department"
          className="inline-flex w-fit border border-border bg-surface p-1"
        >
          {TAB_ITEMS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => handleTabChange(tab.id)}
                className={`relative min-h-[36px] cursor-pointer px-5 text-[0.74rem] font-medium uppercase tracking-[0.11em] transition-colors duration-200 ${
                  isActive ? "text-ivory" : "text-charcoal hover:text-olive"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="directory-active-tab"
                    transition={{ duration: 0.28, ease: MOTION_EASE.editorial }}
                    className="absolute inset-0 bg-charcoal"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="relative flex w-full items-end gap-2 sm:max-w-xs"
        >
          <div className="relative flex-1">
            <label
              htmlFor="directory-search"
              className="editorial-label mb-1 block text-[0.6rem] text-muted"
            >
              Search Products
            </label>
            <SearchIcon
              size={15}
              strokeWidth={1.6}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2.5 left-0 text-muted"
            />
            <input
              id="directory-search"
              type="search"
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
              placeholder="Search shirts, shoes, bags..."
              className="w-full border-b border-border bg-transparent py-2 pl-6 text-[0.88rem] text-charcoal placeholder:text-muted/60 transition-colors focus:border-olive focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="min-h-[36px] cursor-pointer border border-border bg-surface px-3.5 text-[0.72rem] font-medium uppercase tracking-[0.1em] text-charcoal transition-colors hover:border-charcoal hover:bg-charcoal hover:text-ivory"
          >
            Find
          </button>
        </form>
      </div>

      {/* Loading State */}
      {isLoading && <CategoryDirectorySkeleton count={6} />}

      {/* Error State */}
      {!isLoading && error && (
        <div className="border border-border bg-surface px-6 py-10 text-center">
          <p className="text-[0.95rem] font-medium text-charcoal">
            Unable to load collections
          </p>
          <p className="mt-1.5 text-[0.85rem] text-muted">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-4 inline-flex min-h-[38px] cursor-pointer items-center gap-2 border border-charcoal bg-charcoal px-4 text-[0.74rem] font-medium uppercase tracking-[0.1em] text-ivory transition-colors hover:bg-olive hover:border-olive"
          >
            <RefreshCw size={14} strokeWidth={1.7} aria-hidden="true" />
            <span>Try Again</span>
          </button>
        </div>
      )}

      {/* Organized Tabbed Collections */}
      {!isLoading && !error && (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: MOTION_EASE.editorial }}
            className="space-y-10"
          >
            {(activeTab === "all" || activeTab === "men") && (
              <DepartmentSection
                department="men"
                title="Men's Collection"
                cards={menCards}
                products={menQuery.products}
                gridClassName="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7"
              />
            )}

            {(activeTab === "all" || activeTab === "women") && (
              <DepartmentSection
                department="women"
                title="Women's Collection"
                cards={womenCards}
                products={womenQuery.products}
                gridClassName="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-6"
              />
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Search, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { MOTION_EASE } from "../../config/motion";
import { resolveImageUrl } from "../../lib/api";
import { fetchProducts, formatINR } from "../../lib/productsApi";
import type { Product } from "../../types/product.types";
import { Container } from "../common/Container";

interface SearchOverlayProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

/**
 * Slide-down search drawer wired directly to GET /api/products with
 * debouncing and AbortController request cancellation.
 */
export function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setIsLoading(true);
      fetchProducts(
        { search: query.trim() || undefined, limit: 4 },
        controller.signal,
      )
        .then((res) => setResults(res.products))
        .catch((err) => {
          if (!axios.isCancel(err) && !controller.signal.aborted) {
            setResults([]);
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setIsLoading(false);
          }
        });
    }, 220);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [isOpen, query]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    onClose();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="search-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-charcoal/30 backdrop-blur-[1px]"
          />

          <motion.div
            key="search-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Search ShopSmart"
            initial={{ y: "-100%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.34, ease: MOTION_EASE.curtain }}
            className="fixed inset-x-0 top-0 z-50 border-b border-border bg-ivory pb-8 pt-5 sm:pb-10"
          >
            <Container>
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-3 border-b border-charcoal/25 pb-3"
              >
                <Search
                  size={20}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="shrink-0 text-muted"
                />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search shirts, trousers, dresses, watches, bags..."
                  className="w-full bg-transparent font-display text-[1.2rem] text-charcoal placeholder:text-muted/60 focus:outline-none sm:text-[1.5rem]"
                />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close search"
                  className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center text-charcoal transition-colors hover:text-olive"
                >
                  <X size={20} strokeWidth={1.5} />
                </button>
              </form>

              <div className="mt-5 flex items-center justify-between">
                <p className="editorial-label text-muted">
                  {isLoading
                    ? "Searching..."
                    : query.trim()
                      ? "Matching products"
                      : "Popular products"}
                </p>
                <Link
                  to={
                    query.trim()
                      ? `/search?q=${encodeURIComponent(query.trim())}`
                      : "/search"
                  }
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-[0.8rem] font-medium text-charcoal transition-colors hover:text-olive"
                >
                  View all results
                  <ArrowRight size={13} strokeWidth={1.6} />
                </Link>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
                {results.length > 0 ? (
                  results.map((product) => (
                    <Link
                      key={product.id}
                      to={`/products/${product.slug}`}
                      onClick={onClose}
                      className="group block"
                    >
                      <div className="aspect-[3/4] overflow-hidden bg-ivory-soft">
                        <img
                          src={resolveImageUrl(product.thumbnail)}
                          alt={product.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      </div>
                      <p className="mt-2 truncate text-[0.86rem] font-medium text-charcoal transition-colors group-hover:text-olive">
                        {product.title}
                      </p>
                      <p className="mt-0.5 text-[0.82rem] text-muted tabular-nums">
                        {formatINR(
                          product.discountPercentage > 0
                            ? product.salePrice
                            : product.price,
                        )}
                      </p>
                    </Link>
                  ))
                ) : (
                  !isLoading && (
                    <p className="col-span-full py-6 text-[0.94rem] text-muted">
                      {query.trim()
                        ? `No products matched "${query.trim()}".`
                        : "No products available yet."}
                    </p>
                  )
                )}
              </div>
            </Container>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

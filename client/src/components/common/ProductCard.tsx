import { useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Eye, Heart, ImageOff, Loader2, Star } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useWishlist } from "../../hooks/useWishlist";
import { resolveImageUrl } from "../../lib/api";
import { formatINR } from "../../lib/productsApi";
import type { Product } from "../../types/product.types";

interface ProductCardProps {
  readonly product: Product;
  readonly className?: string;
}

/**
 * Crisp, proportional fashion product card (4:5 aspect ratio):
 * - Smooth scale zoom on hover (keeps original photo unchanged)
 * - Clean brand, title, INR sale/list price, discount badge, stock, and rating (when > 0)
 * - Animated bottom-reveal Quick View button (always accessible on mobile)
 * - Wishlist button synchronized with MongoDB for authenticated users
 */
export function ProductCard({ product, className = "" }: ProductCardProps) {
  const { isAuthenticated } = useAuth();
  const { isWishlisted, isPending: isWishlistPending, toggleWishlist } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const [imgFailed, setImgFailed] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const wishlistBusy = isWishlistPending(product.id);

  const handleWishlistClick = () => {
    if (wishlistBusy) return;
    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: `${location.pathname}${location.search}` },
      });
      return;
    }
    void toggleWishlist(product);
  };

  const imageUrl = resolveImageUrl(product.thumbnail || product.images[0] || "");
  const hasDiscount =
    product.discountPercentage > 0 && product.salePrice < product.price;
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <article className={`group flex h-full flex-col ${className}`}>
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-ivory-soft">
        <Link
          to={`/products/${product.slug}`}
          className="block h-full w-full"
          aria-label={`View ${product.title}`}
        >
          {!imgFailed && imageUrl ? (
            <img
              src={imageUrl}
              alt={`${product.title} by ${product.brand}`}
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.05] motion-reduce:transition-none"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 border border-border bg-ivory-soft px-3 text-center text-muted">
              <ImageOff size={20} strokeWidth={1.3} aria-hidden="true" />
              <span className="text-[0.72rem]">Image unavailable</span>
            </div>
          )}
        </Link>

        {/* Compact top-left stock or discount badge */}
        {(isOutOfStock || hasDiscount) && (
          <span
            className={`pointer-events-none absolute top-2 left-2 px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.06em] ${
              isOutOfStock ? "bg-charcoal text-ivory" : "bg-olive text-ivory"
            }`}
          >
            {isOutOfStock
              ? "Out of stock"
              : `-${Math.round(product.discountPercentage)}%`}
          </span>
        )}

        {/* Wishlist toggle */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.85 }}
          disabled={wishlistBusy}
          aria-busy={wishlistBusy || undefined}
          onClick={handleWishlistClick}
          aria-label={
            wishlisted
              ? `Remove ${product.title} from wishlist`
              : `Save ${product.title} to wishlist`
          }
          aria-pressed={wishlisted}
          className={`absolute top-2 right-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-surface/92 text-charcoal transition-all duration-200 hover:bg-surface hover:text-olive disabled:cursor-wait disabled:opacity-75 ${
            wishlisted ? "text-olive" : ""
          }`}
        >
          {wishlistBusy ? (
            <Loader2
              size={14}
              strokeWidth={1.8}
              className="animate-spin motion-reduce:animate-none"
            />
          ) : (
            <Heart
              size={14}
              strokeWidth={1.65}
              fill={wishlisted ? "currentColor" : "none"}
            />
          )}
        </motion.button>

        {/* Desktop Quick View — smooth upward reveal with olive fill wipe */}
        <div className="absolute inset-x-0 bottom-0 hidden overflow-hidden lg:block">
          <Link
            to={`/products/${product.slug}`}
            className="group/qv relative flex h-9 w-full translate-y-full items-center justify-between overflow-hidden bg-ivory/96 px-3 text-[0.68rem] font-medium uppercase tracking-[0.1em] text-charcoal transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 focus-visible:translate-y-0 motion-reduce:transition-none"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 origin-bottom scale-y-0 bg-olive transition-transform duration-280 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover/qv:scale-y-100 motion-reduce:transition-none"
            />

            <span className="relative z-10 inline-flex items-center gap-1.5 transition-colors duration-250 group-hover/qv:text-ivory">
              <Eye size={13} strokeWidth={1.65} aria-hidden="true" />
              <span className="relative inline-flex overflow-hidden leading-tight">
                <span className="inline-block transition-transform duration-280 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover/qv:-translate-y-full motion-reduce:transform-none">
                  Quick View
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-0 inline-block translate-y-full transition-transform duration-280 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover/qv:translate-y-0 motion-reduce:hidden"
                >
                  Quick View
                </span>
              </span>
            </span>

            <ArrowUpRight
              size={13}
              strokeWidth={1.7}
              aria-hidden="true"
              className="relative z-10 text-charcoal/70 transition-all duration-250 group-hover/qv:translate-x-0.5 group-hover/qv:-translate-y-0.5 group-hover/qv:text-ivory"
            />
          </Link>
        </div>

        {/* Mobile Quick View — compact & always tappable */}
        <Link
          to={`/products/${product.slug}`}
          className="absolute inset-x-0 bottom-0 flex min-h-[30px] items-center justify-between bg-ivory/92 px-2.5 text-[0.64rem] font-medium uppercase tracking-[0.08em] text-charcoal backdrop-blur-[2px] active:bg-olive active:text-ivory lg:hidden"
        >
          <span className="inline-flex items-center gap-1">
            <Eye size={12} strokeWidth={1.65} aria-hidden="true" />
            Quick View
          </span>
          <ArrowUpRight size={12} strokeWidth={1.65} aria-hidden="true" />
        </Link>
      </div>

      {/* Product Info */}
      <div className="mt-2.5 flex flex-1 flex-col justify-between gap-1">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[0.66rem] font-medium uppercase tracking-[0.07em] text-muted">
              {product.brand}
            </p>
            {product.rating > 0 && (
              <span
                className="inline-flex shrink-0 items-center gap-0.5 text-[0.7rem] font-medium text-charcoal tabular-nums"
                title="Demo rating"
              >
                <Star
                  size={10}
                  strokeWidth={1.8}
                  className="fill-olive text-olive"
                  aria-hidden="true"
                />
                {product.rating.toFixed(1)}
              </span>
            )}
          </div>

          <Link
            to={`/products/${product.slug}`}
            className="mt-0.5 block line-clamp-1 text-[0.86rem] leading-snug font-medium text-charcoal transition-colors duration-200 hover:text-olive"
          >
            {product.title}
          </Link>

          <div className="mt-0.5 flex flex-wrap items-baseline gap-1.5">
            <span className="text-[0.86rem] font-semibold text-charcoal tabular-nums">
              {formatINR(hasDiscount ? product.salePrice : product.price)}
            </span>
            {hasDiscount && (
              <span className="text-[0.74rem] text-muted line-through tabular-nums">
                {formatINR(product.price)}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-[0.7rem]">
          <span
            className={
              isOutOfStock
                ? "font-medium text-error"
                : isLowStock
                  ? "font-medium text-olive"
                  : "text-muted"
            }
          >
            {isOutOfStock
              ? "Unavailable"
              : isLowStock
                ? `Only ${product.stock} left`
                : "In stock"}
          </span>

          {product.colors.length > 0 && (
            <span className="truncate text-muted">
              {product.colors[0]}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

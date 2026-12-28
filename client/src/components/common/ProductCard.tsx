import { useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Eye, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import type { Product } from "../../types/product.types";
import { formatINR } from "../../data/products";

interface ProductCardProps {
  readonly product: Product;
  readonly className?: string;
}

/**
 * Reusable product card:
 * - Always keeps the original product image unchanged (no image swap on hover)
 * - Smooth subtle scale zoom inside an overflow-hidden frame
 * - Animated bottom-reveal Quick View button with olive fill wipe & masked label swap
 * - Quick View stays accessible on mobile without requiring hover
 */
export function ProductCard({ product, className = "" }: ProductCardProps) {
  const [wishlisted, setWishlisted] = useState(false);

  return (
    <article className={`group flex flex-col ${className}`}>
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-ivory-soft">
        <Link
          to={`/products/${product.slug}`}
          className="block h-full w-full"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.image}
            srcSet={product.srcSet}
            sizes="(max-width: 640px) 46vw, (max-width: 1024px) 32vw, 24vw"
            alt={product.alt}
            loading="lazy"
            decoding="async"
            className={`h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.055] motion-reduce:transition-none ${
              product.imgPosition ?? "object-center"
            }`}
          />
        </Link>

        {/* Wishlist icon toggle */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.85 }}
          onClick={() => setWishlisted((prev) => !prev)}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={wishlisted}
          className={`absolute top-2.5 right-2.5 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-surface/92 text-charcoal transition-all duration-200 hover:bg-surface hover:text-olive ${
            wishlisted ? "text-olive" : ""
          }`}
        >
          <Heart
            size={15}
            strokeWidth={1.65}
            fill={wishlisted ? "currentColor" : "none"}
          />
        </motion.button>

        {/* Desktop Quick View — smooth upward reveal with olive fill wipe & masked text */}
        <div className="absolute inset-x-0 bottom-0 hidden overflow-hidden lg:block">
          <Link
            to={`/products/${product.slug}`}
            className="qv-btn group/qv relative flex h-11 w-full translate-y-full items-center justify-between overflow-hidden bg-ivory/96 px-4 text-[0.74rem] font-medium uppercase tracking-[0.12em] text-charcoal transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 focus-visible:translate-y-0 motion-reduce:transition-none"
          >
            {/* Background wipe fill on button hover */}
            <span
              aria-hidden="true"
              className="absolute inset-0 origin-bottom scale-y-0 bg-olive transition-transform duration-280 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover/qv:scale-y-100 motion-reduce:transition-none"
            />

            {/* Masked vertical text swap */}
            <span className="relative z-10 inline-flex items-center gap-2 transition-colors duration-250 group-hover/qv:text-ivory">
              <Eye size={14} strokeWidth={1.65} aria-hidden="true" />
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
              size={15}
              strokeWidth={1.7}
              aria-hidden="true"
              className="relative z-10 text-charcoal/70 transition-all duration-250 group-hover/qv:translate-x-0.5 group-hover/qv:-translate-y-0.5 group-hover/qv:text-ivory"
            />
          </Link>
        </div>

        {/* Mobile Quick View — always accessible without hover */}
        <Link
          to={`/products/${product.slug}`}
          className="absolute inset-x-0 bottom-0 flex min-h-[36px] items-center justify-between bg-ivory/92 px-3 text-[0.68rem] font-medium uppercase tracking-[0.1em] text-charcoal backdrop-blur-[2px] active:bg-olive active:text-ivory lg:hidden"
        >
          <span className="inline-flex items-center gap-1.5">
            <Eye size={13} strokeWidth={1.65} aria-hidden="true" />
            Quick View
          </span>
          <ArrowUpRight size={13} strokeWidth={1.65} aria-hidden="true" />
        </Link>
      </div>

      {/* Product info — aligned and readable */}
      <div className="mt-3 flex flex-1 flex-col justify-between gap-1.5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              to={`/products/${product.slug}`}
              className="text-[0.9rem] leading-snug font-medium text-charcoal transition-colors duration-200 hover:text-olive sm:text-[0.94rem]"
            >
              {product.name}
            </Link>
            <span className="shrink-0 text-[0.86rem] font-medium text-charcoal tabular-nums sm:text-[0.9rem]">
              {formatINR(product.priceINR)}
            </span>
          </div>
          <p className="mt-0.5 text-[0.78rem] text-muted sm:text-[0.82rem]">
            {product.subtitle}
          </p>
        </div>

        {product.colors.length > 0 && (
          <div
            className="flex items-center gap-1.5 pt-0.5"
            aria-label="Available colours"
          >
            {product.colors.map((swatch) => (
              <span
                key={swatch.name}
                title={swatch.name}
                className="h-2.5 w-2.5 rounded-full border border-charcoal/20"
                style={{ backgroundColor: swatch.hex }}
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

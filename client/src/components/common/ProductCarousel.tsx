import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "../../types/product.types";
import { Button } from "./Button";
import { ProductCard } from "./ProductCard";

interface ProductCarouselProps {
  readonly products: readonly Product[];
  readonly ariaLabel: string;
  readonly heading?: string;
  readonly description?: string;
  readonly viewAllTo?: string;
}

/**
 * Editorial horizontal product gallery with prev/next arrows aligned
 * directly on the heading row — zero empty vertical gap above the cards.
 */
export function ProductCarousel({
  products,
  ariaLabel,
  heading,
  description,
  viewAllTo,
}: ProductCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateBounds = useCallback(() => {
    const el = trackRef.current;
    if (!el) {
      return;
    }
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateBounds();
    window.addEventListener("resize", updateBounds);
    return () => window.removeEventListener("resize", updateBounds);
  }, [updateBounds, products.length]);

  const scrollByStep = (direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) {
      return;
    }
    const distance = Math.max(el.clientWidth * 0.72, 260);
    el.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) {
      return;
    }
    const el = trackRef.current;
    if (!el) {
      return;
    }
    dragStateRef.current = {
      active: true,
      startX: event.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) {
      return;
    }
    const el = trackRef.current;
    if (!el) {
      return;
    }
    const delta = event.clientX - dragStateRef.current.startX;
    if (Math.abs(delta) > 6) {
      dragStateRef.current.moved = true;
    }
    el.scrollLeft = dragStateRef.current.startScrollLeft - delta;
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
  };

  const handleClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (dragStateRef.current.moved) {
      event.preventDefault();
      event.stopPropagation();
      dragStateRef.current.moved = false;
    }
  };

  return (
    <div className="relative" role="region" aria-label={ariaLabel}>
      {/* Inline Heading + View All + Arrows Row */}
      <div className="mb-4 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {heading && (
            <h2 className="font-display text-[clamp(1.65rem,3vw,2.4rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-charcoal">
              {heading}
            </h2>
          )}
          {description && (
            <p className="mt-1 max-w-lg text-[0.9rem] leading-[1.45] text-muted">
              {description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end">
          {viewAllTo && (
            <Button to={viewAllTo} variant="ghost" showArrow>
              View all
            </Button>
          )}

          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              onClick={() => scrollByStep("prev")}
              disabled={!canPrev}
              aria-label="Scroll to previous products"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-border bg-surface text-charcoal transition-colors duration-200 hover:border-charcoal hover:bg-charcoal hover:text-ivory disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-border disabled:hover:bg-surface disabled:hover:text-charcoal"
            >
              <ChevronLeft size={17} strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => scrollByStep("next")}
              disabled={!canNext}
              aria-label="Scroll to next products"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-border bg-surface text-charcoal transition-colors duration-200 hover:border-charcoal hover:bg-charcoal hover:text-ivory disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-border disabled:hover:bg-surface disabled:hover:text-charcoal"
            >
              <ChevronRight size={17} strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Snap Track */}
      <div
        ref={trackRef}
        onScroll={updateBounds}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onClickCapture={handleClickCapture}
        tabIndex={0}
        className="no-scrollbar flex cursor-grab snap-x snap-mandatory gap-3.5 overflow-x-auto pb-1 active:cursor-grabbing sm:gap-5 lg:gap-6"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[46%] min-w-[200px] shrink-0 snap-start sm:w-[31.5%] lg:w-[23.4%]"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  );
}

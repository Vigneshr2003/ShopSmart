import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Heart,
  ImageOff,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  Sparkles,
  Star,
} from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { MOTION_EASE } from "../config/motion";
import { useAuth } from "../hooks/useAuth";
import { preloadAuthPage } from "../routes/lazyPages";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import { extractApiError, resolveImageUrl } from "../lib/api";
import {
  fetchProductByIdentifier,
  fetchProducts,
  formatINR,
} from "../lib/productsApi";
import type { Product, ProductVariant } from "../types/product.types";
import { BackButton } from "../components/common/BackButton";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { ProductCard } from "../components/common/ProductCard";
import { ProductDetailSkeleton } from "../components/common/Skeleton";

function findMatchingVariant(
  variants: readonly ProductVariant[],
  color: string | null,
  size: string | null,
  requiresColor: boolean,
  requiresSize: boolean,
): ProductVariant | null {
  if (variants.length === 0) {
    return null;
  }
  if (!requiresColor && !requiresSize) {
    return variants[0] ?? null;
  }
  if (requiresColor && !color) {
    return null;
  }
  if (requiresSize && !size) {
    return null;
  }
  return (
    variants.find(
      (variant) =>
        (!requiresColor || variant.color === color) &&
        (!requiresSize || variant.size === size),
    ) ?? null
  );
}

export function ProductDetail() {
  const { slug = "" } = useParams<{ slug: string }>();
  const { isAuthenticated } = useAuth();
  const { isWishlisted, isPending: isWishlistPending, toggleWishlist } = useWishlist();
  const { addToCart, isAdding, getVariantQuantity } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [bagFeedback, setBagFeedback] = useState<{
    readonly type: "success" | "error";
    readonly message: string;
  } | null>(null);

  const wishlisted = product ? isWishlisted(product.id) : false;
  const wishlistBusy = product ? isWishlistPending(product.id) : false;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setIsLoading(true);
      setError(null);
      setActiveImageIdx(0);
      setFailedImages({});
      setSelectedColor(null);
      setSelectedSize(null);
      setQuantity(1);
      setBagFeedback(null);

      try {
        const fetched = await fetchProductByIdentifier(slug, controller.signal);
        if (!active) return;
        setProduct(fetched);

        // Pre-select the first available color (only if product has color variants).
        const initialColors = fetched.colors;
        const firstInStockColor =
          initialColors.find((color) =>
            fetched.variants.some((v) => v.color === color && v.stock > 0),
          ) ??
          initialColors[0] ??
          null;
        setSelectedColor(firstInStockColor);

        // Pre-select the first in-stock size if product has sizes.
        if (fetched.sizes.length > 0) {
          const matchingSize =
            fetched.sizes.find((size) =>
              fetched.variants.some(
                (v) =>
                  (!firstInStockColor || v.color === firstInStockColor) &&
                  v.size === size &&
                  v.stock > 0,
              ),
            ) ?? null;
          setSelectedSize(matchingSize);
        }

        const genderFilter =
          fetched.gender === "men" || fetched.gender === "women"
            ? fetched.gender
            : undefined;
        const relRes = await fetchProducts(
          {
            gender: genderFilter,
            category: fetched.category,
            limit: 6,
          },
          controller.signal,
        );
        if (active) {
          setRelated(
            relRes.products.filter((item) => item.id !== fetched.id).slice(0, 5),
          );
        }
      } catch (err) {
        if (axios.isCancel(err) || controller.signal.aborted) return;
        if (active) {
          setProduct(null);
          setError(extractApiError(err));
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [slug, reloadTick]);

  const variants = useMemo(() => product?.variants ?? [], [product]);
  const requiresColor = Boolean(product && product.colors.length > 0);
  const requiresSize = Boolean(product && product.sizes.length > 0);

  // Sizes available for the currently selected color, with live stock per color+size.
  const colorSizeOptions = useMemo(() => {
    if (!product || product.sizes.length === 0) {
      return [];
    }
    return product.sizes.map((size) => {
      const variant = variants.find(
        (v) =>
          (!requiresColor || v.color === selectedColor) && v.size === size,
      );
      return {
        size,
        stock: variant ? variant.stock : 0,
        exists: Boolean(variant),
      };
    });
  }, [product, variants, requiresColor, selectedColor]);

  const selectedVariant = useMemo(
    () =>
      findMatchingVariant(
        variants,
        selectedColor,
        selectedSize,
        requiresColor,
        requiresSize,
      ),
    [variants, selectedColor, selectedSize, requiresColor, requiresSize],
  );

  const alreadyInBag =
    product && selectedVariant
      ? getVariantQuantity(product.id, selectedVariant.id)
      : 0;
  const maxAddable = selectedVariant
    ? Math.max(0, selectedVariant.stock - alreadyInBag)
    : 0;

  const handleSelectColor = (color: string) => {
    setSelectedColor(color);
    setBagFeedback(null);

    if (!product) return;

    // Reset size if the previously selected size is unavailable or OOS for this color.
    if (requiresSize) {
      const stillValid =
        selectedSize !== null &&
        product.variants.some(
          (v) => v.color === color && v.size === selectedSize && v.stock > 0,
        );
      if (!stillValid) {
        setSelectedSize(null);
      } else {
        const nextVariant = product.variants.find(
          (v) => v.color === color && v.size === selectedSize,
        );
        if (nextVariant) {
          const remaining = Math.max(
            0,
            nextVariant.stock - getVariantQuantity(product.id, nextVariant.id),
          );
          setQuantity((prev) =>
            remaining > 0 ? Math.min(prev, remaining) : 1,
          );
        }
      }
    } else {
      const nextVariant = product.variants.find((v) => v.color === color);
      if (nextVariant) {
        const remaining = Math.max(
          0,
          nextVariant.stock - getVariantQuantity(product.id, nextVariant.id),
        );
        setQuantity((prev) => (remaining > 0 ? Math.min(prev, remaining) : 1));
      }
    }
  };

  const handleSelectSize = (size: string) => {
    setSelectedSize(size);
    setBagFeedback(null);
    if (!product) return;

    const nextVariant = product.variants.find(
      (v) => (!requiresColor || v.color === selectedColor) && v.size === size,
    );
    if (nextVariant) {
      const remaining = Math.max(
        0,
        nextVariant.stock - getVariantQuantity(product.id, nextVariant.id),
      );
      setQuantity((prev) => (remaining > 0 ? Math.min(prev, remaining) : 1));
    }
  };

  const handleWishlistClick = () => {
    if (!product || wishlistBusy) return;
    if (!isAuthenticated) {
      void preloadAuthPage();
      navigate("/login", {
        state: { from: `${location.pathname}${location.search}` },
      });
      return;
    }
    void toggleWishlist(product);
  };

  const handleAddToBag = async () => {
    if (!product || !selectedVariant || isAdding) return;

    if (!isAuthenticated) {
      void preloadAuthPage();
      navigate("/login", {
        state: { from: `${location.pathname}${location.search}` },
      });
      return;
    }

    if (selectedVariant.stock <= 0 || maxAddable <= 0) {
      setBagFeedback({
        type: "error",
        message:
          selectedVariant.stock <= 0
            ? "Selected variant is out of stock."
            : `You already have all ${selectedVariant.stock} available unit${selectedVariant.stock === 1 ? "" : "s"} in your bag.`,
      });
      return;
    }

    const safeQty = Math.min(Math.max(1, quantity), maxAddable);
    setBagFeedback(null);
    const result = await addToCart({
      productId: product.id,
      variantId: selectedVariant.id,
      quantity: safeQty,
    });

    if (result.ok) {
      setBagFeedback({ type: "success", message: result.message });
      setQuantity(1);
    } else {
      setBagFeedback({ type: "error", message: result.message });
    }
  };

  if (isLoading) {
    return (
      <section className="py-5 sm:py-8 lg:rounded-b-[32px] lg:py-10">
        <Container>
          <div className="mb-4">
            <BackButton fallbackTo="/search" />
          </div>
          <ProductDetailSkeleton />
        </Container>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="py-16 lg:rounded-b-[32px]">
        <Container className="text-center">
          <p className="editorial-label text-olive">Not Found</p>
          <h1 className="mt-2 font-display text-[clamp(1.65rem,3vw,2.4rem)] font-semibold text-charcoal">
            Product unavailable
          </h1>
          <p className="mx-auto mt-2 max-w-md text-[0.9rem] text-muted">
            {error ?? "We could not find that product in the catalog."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setReloadTick((prev) => prev + 1)}
            >
              <RefreshCw size={14} className="mr-1 inline" />
              Retry
            </Button>
            <Button to="/" variant="primary" showArrow>
              Return Home
            </Button>
          </div>
        </Container>
      </section>
    );
  }

  const gallery =
    product.images.length > 0 ? product.images : [product.thumbnail];
  const currentRawUrl = gallery[activeImageIdx] ?? gallery[0] ?? "";
  const currentImgUrl = resolveImageUrl(currentRawUrl);
  const hasDiscount =
    product.discountPercentage > 0 && product.salePrice < product.price;

  const selectionIncomplete =
    (requiresColor && !selectedColor) || (requiresSize && !selectedSize);
  const variantOutOfStock = Boolean(
    selectedVariant && selectedVariant.stock <= 0,
  );
  const bagLimitReached = Boolean(
    selectedVariant && selectedVariant.stock > 0 && maxAddable <= 0,
  );
  const canAddToBag =
    Boolean(selectedVariant) &&
    !selectionIncomplete &&
    !variantOutOfStock &&
    !bagLimitReached &&
    !isAdding;

  const addToBagLabel = isAdding
    ? "Adding..."
    : selectionIncomplete
      ? requiresColor && !selectedColor
        ? "Select Colour"
        : "Select Size"
      : !selectedVariant
        ? "Unavailable"
        : variantOutOfStock
          ? "Out of Stock"
          : bagLimitReached
            ? "Max in Bag"
            : "Add to Bag";

  const clampedQty = maxAddable > 0 ? Math.min(quantity, maxAddable) : 1;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25, ease: MOTION_EASE.editorial }}
      className="py-5 sm:py-8 lg:rounded-b-[32px] lg:py-10"
    >
      <Container>
        <div className="mb-4">
          <BackButton fallbackTo="/search" />
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Balanced Gallery: Thumbnails left on sm+, bottom strip on mobile */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row lg:col-span-6">
            {gallery.length > 1 && (
              <div className="flex shrink-0 gap-2.5 overflow-x-auto pb-1 sm:w-20 sm:flex-col sm:overflow-y-auto sm:pb-0">
                {gallery.map((rawUrl, idx) => (
                  <button
                    key={`${rawUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={`aspect-[4/5] w-16 shrink-0 cursor-pointer overflow-hidden border bg-ivory-soft transition-all duration-200 sm:w-full ${
                      idx === activeImageIdx
                        ? "border-charcoal opacity-100"
                        : "border-border opacity-65 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={resolveImageUrl(rawUrl)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="group relative aspect-[4/5] max-h-[560px] flex-1 overflow-hidden bg-ivory-soft">
              <AnimatePresence mode="wait">
                {!failedImages[activeImageIdx] && currentImgUrl ? (
                  <motion.img
                    key={currentImgUrl}
                    src={currentImgUrl}
                    alt={`${product.title} by ${product.brand}`}
                    initial={{ opacity: 0.25, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.25 }}
                    transition={{ duration: 0.28, ease: MOTION_EASE.editorial }}
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [activeImageIdx]: true,
                      }))
                    }
                    className="h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted">
                    <ImageOff size={28} strokeWidth={1.3} />
                    <span className="text-[0.82rem]">Image unavailable</span>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Product Details — crisp variant inventory picker & Add to Bag */}
          <div className="max-w-lg lg:col-span-6 lg:pl-4">
            <div className="flex items-center justify-between gap-4">
              <p className="editorial-label text-[0.625rem] text-olive">
                {product.brand}
              </p>
              {product.rating > 0 && (
                <span
                  className="inline-flex items-center gap-1 text-[0.78rem] font-medium text-charcoal tabular-nums"
                  title="Demo rating"
                >
                  <Star
                    size={12}
                    strokeWidth={1.8}
                    className="fill-olive text-olive"
                    aria-hidden="true"
                  />
                  {product.rating.toFixed(1)}
                </span>
              )}
            </div>

            <h1 className="mt-1.5 font-display text-[clamp(1.45rem,2.4vw,2.05rem)] leading-[1.12] font-semibold tracking-[-0.025em] text-charcoal">
              {product.title}
            </h1>

            <div className="mt-2.5 flex flex-wrap items-baseline gap-2.5">
              <span className="font-display text-[1.35rem] font-semibold text-charcoal tabular-nums">
                {formatINR(hasDiscount ? product.salePrice : product.price)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-[0.9rem] text-muted line-through tabular-nums">
                    {formatINR(product.price)}
                  </span>
                  <span className="bg-olive px-1.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.06em] text-ivory">
                    -{Math.round(product.discountPercentage)}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-4 text-[0.9rem] leading-[1.65] text-muted">
              {product.description}
            </p>

            {/* Colour selector */}
            {requiresColor && (
              <div className="mt-5">
                <p className="editorial-label mb-2 text-[0.62rem] text-charcoal">
                  Colour{" "}
                  {selectedColor && (
                    <span className="ml-1 font-normal normal-case tracking-normal text-muted">
                      — {selectedColor}
                    </span>
                  )}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => {
                    const colorTotalStock = variants
                      .filter((v) => v.color === color)
                      .reduce((sum, v) => sum + v.stock, 0);
                    const colorOutOfStock = colorTotalStock <= 0;
                    const isSelected = selectedColor === color;

                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => handleSelectColor(color)}
                        aria-pressed={isSelected}
                        className={`min-h-[36px] cursor-pointer border px-3 text-[0.78rem] font-medium transition-colors ${
                          isSelected
                            ? "border-charcoal bg-charcoal text-ivory"
                            : colorOutOfStock
                              ? "border-border bg-ivory/50 text-muted/70 line-through hover:border-charcoal/40"
                              : "border-border bg-surface text-charcoal hover:border-olive"
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size selector — reflects stock for the selected color */}
            {requiresSize && (
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="editorial-label text-[0.62rem] text-charcoal">
                    Size{" "}
                    {selectedSize && (
                      <span className="ml-1 font-normal normal-case tracking-normal text-muted">
                        — {selectedSize}
                      </span>
                    )}
                  </p>
                  {requiresColor && !selectedColor && (
                    <span className="text-[0.72rem] text-muted">
                      Choose a colour first
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {colorSizeOptions.map(({ size, stock, exists }) => {
                    const unavailable = !exists || stock <= 0;
                    const isSelected = selectedSize === size;

                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={unavailable || (requiresColor && !selectedColor)}
                        aria-pressed={isSelected}
                        title={
                          unavailable
                            ? "Out of stock"
                            : `${stock} available`
                        }
                        onClick={() => handleSelectSize(size)}
                        className={`min-h-[38px] min-w-[46px] border px-3 text-[0.78rem] font-medium transition-colors ${
                          isSelected && !unavailable
                            ? "cursor-pointer border-charcoal bg-charcoal text-ivory"
                            : unavailable
                              ? "cursor-not-allowed border-border/70 bg-ivory/60 text-muted/55 line-through"
                              : "cursor-pointer border-border bg-surface text-charcoal hover:border-olive disabled:cursor-not-allowed disabled:opacity-50"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Live Variant Stock State */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[0.8rem]">
              {selectionIncomplete ? (
                <p className="text-muted">
                  Select {requiresColor && !selectedColor ? "a colour" : "a size"} to view stock availability.
                </p>
              ) : !selectedVariant || selectedVariant.stock <= 0 ? (
                <p className="font-medium text-error">Out of stock</p>
              ) : (
                <p className="font-medium text-olive">
                  {selectedVariant.stock <= 5
                    ? `Low stock — only ${selectedVariant.stock} left`
                    : `In stock (${selectedVariant.stock} available)`}
                </p>
              )}

              {alreadyInBag > 0 && (
                <span className="text-[0.76rem] text-muted tabular-nums">
                  {alreadyInBag} already in your bag
                </span>
              )}
            </div>

            {/* Quantity Picker + Add to Bag + Wishlist */}
            <div className="mt-5 flex flex-wrap items-stretch gap-2.5">
              <div className="inline-flex h-[44px] items-center border border-border bg-surface">
                <button
                  type="button"
                  disabled={!canAddToBag || clampedQty <= 1}
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  aria-label="Decrease quantity"
                  className="inline-flex h-full w-10 cursor-pointer items-center justify-center text-charcoal transition-colors hover:bg-charcoal hover:text-ivory disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus size={14} strokeWidth={1.7} />
                </button>
                <span
                  aria-live="polite"
                  className="inline-flex min-w-[36px] items-center justify-center px-1 text-[0.86rem] font-medium text-charcoal tabular-nums"
                >
                  {clampedQty}
                </span>
                <button
                  type="button"
                  disabled={!canAddToBag || clampedQty >= maxAddable}
                  onClick={() =>
                    setQuantity((prev) => Math.min(maxAddable, prev + 1))
                  }
                  aria-label="Increase quantity"
                  className="inline-flex h-full w-10 cursor-pointer items-center justify-center text-charcoal transition-colors hover:bg-charcoal hover:text-ivory disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus size={14} strokeWidth={1.7} />
                </button>
              </div>

              <Button
                type="button"
                variant="primary"
                size="md"
                loading={isAdding}
                disabled={!canAddToBag}
                onPointerEnter={() => void preloadAuthPage()}
                onFocus={() => void preloadAuthPage()}
                onClick={() => void handleAddToBag()}
                className="flex-1 min-w-[160px]"
              >
                {addToBagLabel}
              </Button>

              <button
                type="button"
                aria-pressed={wishlisted}
                aria-busy={wishlistBusy || undefined}
                disabled={wishlistBusy}
                aria-label={
                  wishlisted ? "Remove from wishlist" : "Save to wishlist"
                }
                onClick={handleWishlistClick}
                className={`inline-flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center border transition-colors disabled:cursor-wait disabled:opacity-70 ${
                  wishlisted
                    ? "border-olive bg-olive text-surface"
                    : "border-border bg-surface text-charcoal hover:border-olive hover:text-olive"
                }`}
              >
                {wishlistBusy ? (
                  <Loader2
                    size={16}
                    strokeWidth={1.8}
                    className="animate-spin motion-reduce:animate-none"
                  />
                ) : (
                  <Heart
                    size={16}
                    strokeWidth={1.6}
                    fill={wishlisted ? "currentColor" : "none"}
                  />
                )}
              </button>
            </div>

            {bagFeedback && (
              <div
                role={bagFeedback.type === "error" ? "alert" : "status"}
                className={`mt-3 flex flex-wrap items-center justify-between gap-2 border-l-2 px-3.5 py-2.5 text-[0.82rem] ${
                  bagFeedback.type === "error"
                    ? "border-error bg-error/8 text-error"
                    : "border-olive bg-surface text-charcoal"
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {bagFeedback.type === "success" && (
                    <Check size={14} strokeWidth={2} className="text-olive" />
                  )}
                  {bagFeedback.message}
                </span>
                {bagFeedback.type === "success" && (
                  <Link
                    to="/cart"
                    className="font-medium text-olive underline underline-offset-4 hover:text-charcoal"
                  >
                    View Bag
                  </Link>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("shopsmart:open-ai", {
                    detail: {
                      prompt: `Tell me about ${product.title} — what sizes and colours are currently in stock?`,
                    },
                  }),
                )
              }
              className="mt-3 inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-2 border border-border bg-ivory/60 px-4 text-[0.74rem] font-medium uppercase tracking-[0.09em] text-charcoal transition-colors hover:border-olive hover:text-olive"
            >
              <Sparkles size={14} strokeWidth={1.7} aria-hidden="true" />
              <span>Ask ShopSmart AI about this item</span>
            </button>

            <dl className="mt-5 divide-y divide-border border-t border-b border-border text-[0.82rem]">
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-muted">SKU</dt>
                <dd className="font-medium text-charcoal">
                  {selectedVariant?.sku ?? product.sku}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-muted">Department</dt>
                <dd className="capitalize font-medium text-charcoal">
                  {product.gender}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-muted">Category</dt>
                <dd className="capitalize font-medium text-charcoal">
                  {product.category} / {product.subcategory}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-12 border-t border-border pt-8">
            <h2 className="mb-5 font-display text-[clamp(1.3rem,2vw,1.65rem)] font-semibold tracking-[-0.02em] text-charcoal">
              Related Products
            </h2>
            <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5 lg:gap-x-5">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </Container>
    </motion.section>
  );
}

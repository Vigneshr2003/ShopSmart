import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ImageOff,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { MOTION_EASE } from "../config/motion";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { resolveImageUrl } from "../lib/api";
import { formatINR } from "../lib/productsApi";
import type { CartItem } from "../types/cart.types";
import { BackButton } from "../components/common/BackButton";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";
import { CartSkeleton } from "../components/common/Skeleton";

function CartItemRow({ item }: { readonly item: CartItem }) {
  const { pendingVariantIds, updateQuantity, removeItem } = useCart();
  const [imageFailed, setImageFailed] = useState(false);
  const [rowError, setRowError] = useState<string | null>(null);

  const isPending = pendingVariantIds.has(item.variantId);
  const imgUrl = resolveImageUrl(item.image);
  const hasDiscount = item.discountPercentage > 0 && item.unitPrice < item.listPrice;
  const maxReached = item.availableStock > 0 && item.quantity >= item.availableStock;

  const handleQtyChange = async (nextQuantity: number) => {
    if (isPending || nextQuantity < 1) {
      return;
    }
    setRowError(null);
    const result = await updateQuantity({
      productId: item.productId,
      variantId: item.variantId,
      quantity: nextQuantity,
    });
    if (!result.ok) {
      setRowError(result.message);
    }
  };

  const handleRemove = async () => {
    if (isPending) {
      return;
    }
    setRowError(null);
    const result = await removeItem({
      productId: item.productId,
      variantId: item.variantId,
    });
    if (!result.ok) {
      setRowError(result.message);
    }
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: MOTION_EASE.editorial }}
      className={`border bg-surface p-3.5 sm:p-4 ${
        item.isAvailable ? "border-border" : "border-error/45"
      }`}
    >
      <div className="flex gap-3.5 sm:gap-4">
        <Link
          to={`/products/${item.productSlug}`}
          className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden bg-ivory-soft sm:w-24"
          aria-label={`View ${item.title}`}
        >
          {imgUrl && !imageFailed ? (
            <img
              src={imgUrl}
              alt={`${item.title} by ${item.brand}`}
              loading="lazy"
              decoding="async"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover object-center transition-transform duration-300 hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted">
              <ImageOff size={18} strokeWidth={1.4} aria-hidden="true" />
            </div>
          )}
        </Link>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="editorial-label text-[0.58rem] text-olive">
                {item.brand}
              </p>
              <Link
                to={`/products/${item.productSlug}`}
                className="mt-0.5 block truncate text-[0.94rem] font-medium text-charcoal transition-colors hover:text-olive"
              >
                {item.title}
              </Link>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[0.76rem] text-muted">
                {item.color && (
                  <span>
                    Colour: <strong className="font-medium text-charcoal">{item.color}</strong>
                  </span>
                )}
                {item.size && (
                  <span>
                    Size: <strong className="font-medium text-charcoal">{item.size}</strong>
                  </span>
                )}
                <span className="text-[0.7rem] opacity-80">SKU: {item.variantSku}</span>
              </div>
            </div>

            <div className="shrink-0 text-right">
              <p className="font-display text-[0.98rem] font-semibold text-charcoal tabular-nums">
                {formatINR(item.lineTotal)}
              </p>
              {hasDiscount && (
                <p className="text-[0.74rem] text-muted line-through tabular-nums">
                  {formatINR(item.listPrice * item.quantity)}
                </p>
              )}
              <p className="mt-0.5 text-[0.7rem] text-muted tabular-nums">
                {formatINR(item.unitPrice)} each
              </p>
            </div>
          </div>

          {(item.stockIssue || rowError) && (
            <p
              role="alert"
              className="flex items-center gap-1.5 border-l-2 border-error bg-error/6 px-2.5 py-1.5 text-[0.76rem] text-error"
            >
              <AlertCircle size={13} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />
              <span>{rowError ?? item.stockIssue}</span>
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-border bg-ivory/60">
                <button
                  type="button"
                  disabled={isPending || item.quantity <= 1}
                  onClick={() => void handleQtyChange(item.quantity - 1)}
                  aria-label={`Decrease quantity for ${item.title}`}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-charcoal transition-colors hover:bg-charcoal hover:text-ivory disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus size={13} strokeWidth={1.7} />
                </button>
                <span className="inline-flex h-8 min-w-[34px] items-center justify-center px-2 text-[0.82rem] font-medium text-charcoal tabular-nums">
                  {isPending ? (
                    <Loader2 size={13} className="animate-spin text-olive motion-reduce:animate-none" />
                  ) : (
                    item.quantity
                  )}
                </span>
                <button
                  type="button"
                  disabled={isPending || !item.isAvailable || maxReached}
                  onClick={() => void handleQtyChange(item.quantity + 1)}
                  aria-label={`Increase quantity for ${item.title}`}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-charcoal transition-colors hover:bg-charcoal hover:text-ivory disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus size={13} strokeWidth={1.7} />
                </button>
              </div>

              {item.isAvailable && item.availableStock <= 5 && (
                <span className="text-[0.72rem] text-olive">
                  {maxReached
                    ? `Max (${item.availableStock})`
                    : `${item.availableStock} left`}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={isPending}
              onClick={() => void handleRemove()}
              aria-label={`Remove ${item.title} from bag`}
              className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 px-2 text-[0.72rem] font-medium uppercase tracking-[0.08em] text-muted transition-colors hover:text-error disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={13} strokeWidth={1.6} aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function Cart() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const {
    items,
    itemCount,
    subtotal,
    listSubtotal,
    totalDiscount,
    hasStockIssues,
    isLoading,
    error,
    refetch,
  } = useCart();

  const deliveryFee = subtotal > 0 && subtotal < 999 ? 49 : 0;
  const estimatedTotal = subtotal + deliveryFee;

  return (
    <>
      <PageHero
        backButton={<BackButton fallbackTo="/search" />}
        eyebrow="Bag"
        title="Shopping Bag"
        description="Your saved variants, validated against live MongoDB stock and pricing."
        meta={isAuthenticated ? `${itemCount} Item${itemCount === 1 ? "" : "s"}` : undefined}
      />

      <section className="py-8 sm:py-10 lg:rounded-b-[32px]">
        <Container>
          {isAuthLoading || (isAuthenticated && isLoading) ? (
            <CartSkeleton />
          ) : !isAuthenticated ? (
            <div className="border border-border bg-surface px-6 py-16 text-center">
              <ShoppingBag
                size={30}
                strokeWidth={1.3}
                aria-hidden="true"
                className="mx-auto text-olive"
              />
              <h2 className="mt-4 font-display text-[1.5rem] font-semibold text-charcoal">
                Sign in to view your shopping bag
              </h2>
              <p className="mx-auto mt-2 max-w-md text-[0.9rem] text-muted">
                Your selected sizes, colours, and quantities are saved securely
                to your account across devices.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button
                  type="button"
                  variant="primary"
                  showArrow
                  onClick={() => navigate("/login", { state: { from: "/cart" } })}
                >
                  Login / Sign Up
                </Button>
                <Button to="/search" variant="outline">
                  Browse Catalogue
                </Button>
              </div>
            </div>
          ) : error ? (
            <div className="border border-error/30 bg-surface px-6 py-12 text-center">
              <p className="font-display text-[1.35rem] font-semibold text-charcoal">
                Couldn&apos;t load your bag
              </p>
              <p className="mt-1.5 text-[0.9rem] text-muted">{error}</p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-5 inline-flex min-h-[40px] cursor-pointer items-center gap-2 bg-charcoal px-5 text-[0.75rem] font-medium uppercase tracking-[0.1em] text-ivory transition-colors hover:bg-olive"
              >
                <RefreshCw size={14} />
                Retry
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="border border-border bg-surface px-6 py-16 text-center">
              <ShoppingBag
                size={30}
                strokeWidth={1.3}
                aria-hidden="true"
                className="mx-auto text-olive"
              />
              <h2 className="mt-4 font-display text-[1.5rem] font-semibold text-charcoal">
                Your bag is empty
              </h2>
              <p className="mx-auto mt-2 max-w-md text-[0.9rem] text-muted">
                Select a product variant and tap Add to Bag to save it here.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button to="/women" variant="primary" showArrow>
                  Shop Women
                </Button>
                <Button to="/men" variant="outline" showArrow>
                  Shop Men
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              <div className="space-y-3.5 lg:col-span-8">
                {hasStockIssues && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 border border-error/35 bg-error/6 px-4 py-3 text-[0.84rem] text-error"
                  >
                    <AlertCircle size={16} strokeWidth={1.7} className="mt-0.5 shrink-0" />
                    <p>
                      One or more items have limited or unavailable stock.
                      Please adjust quantities or remove unavailable variants.
                    </p>
                  </div>
                )}

                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <CartItemRow
                      key={`${item.productId}:${item.variantId}`}
                      item={item}
                    />
                  ))}
                </AnimatePresence>
              </div>

              <aside className="border border-border bg-surface p-6 lg:sticky lg:top-24 lg:col-span-4">
                <h2 className="font-display text-[1.25rem] font-semibold text-charcoal">
                  Order Summary
                </h2>

                <dl className="mt-4 space-y-2.5 border-y border-border py-4 text-[0.88rem]">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted">
                      Items ({itemCount})
                    </dt>
                    <dd className="font-medium text-charcoal tabular-nums">
                      {formatINR(listSubtotal)}
                    </dd>
                  </div>

                  {totalDiscount > 0 && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted">Discount savings</dt>
                      <dd className="font-medium text-olive tabular-nums">
                        −{formatINR(totalDiscount)}
                      </dd>
                    </div>
                  )}

                  <div className="flex justify-between gap-4">
                    <dt className="text-muted">Delivery</dt>
                    <dd className="font-medium text-olive tabular-nums">
                      {deliveryFee === 0 ? "FREE" : formatINR(deliveryFee)}
                    </dd>
                  </div>
                </dl>

                {deliveryFee > 0 && (
                  <p className="mt-3 text-[0.74rem] text-muted">
                    Add <strong className="text-charcoal">{formatINR(999 - subtotal)}</strong> more for free delivery.
                  </p>
                )}

                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <span className="font-display text-[1rem] font-semibold text-charcoal">
                    Total
                  </span>
                  <span className="font-display text-[1.35rem] font-semibold text-charcoal tabular-nums">
                    {formatINR(estimatedTotal)}
                  </span>
                </div>

                {hasStockIssues ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    disabled
                    className="mt-5 w-full"
                  >
                    Resolve Stock Issues
                  </Button>
                ) : (
                  <Button
                    to="/checkout"
                    variant="primary"
                    size="lg"
                    showArrow
                    className="mt-5 w-full"
                  >
                    Proceed to Checkout
                  </Button>
                )}

                <p className="mt-3 text-[0.74rem] leading-[1.5] text-muted">
                  Stock is reserved only at checkout and revalidated before
                  order placement.
                </p>
              </aside>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}

import { Heart, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { useWishlist } from "../hooks/useWishlist";
import { BackButton } from "../components/common/BackButton";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";
import { ProductCard } from "../components/common/ProductCard";
import { ProductGridSkeleton } from "../components/common/Skeleton";

export function Wishlist() {
  const {
    products,
    isLoading,
    error,
    isPending,
    removeFromWishlist,
    refetch,
  } = useWishlist();

  return (
    <>
      <PageHero
        eyebrow="My Account"
        title="Wishlist"
        description="Your saved styles across menswear, womenswear, footwear, and accessories."
        meta={`${products.length} Saved`}
        backButton={<BackButton fallbackTo="/account" />}
      />

      <section className="py-8 sm:py-10 lg:rounded-b-[32px]">
        <Container>
          {isLoading ? (
            <ProductGridSkeleton
              count={5}
              className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-5 lg:gap-x-5"
            />
          ) : error ? (
            <div className="border border-error/30 bg-surface px-6 py-12 text-center">
              <p className="font-display text-[1.35rem] font-semibold text-charcoal">
                Couldn&apos;t load your wishlist
              </p>
              <p className="mt-1.5 text-[0.9rem] text-muted">{error}</p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-5 inline-flex min-h-[40px] cursor-pointer items-center gap-2 bg-charcoal px-5 text-[0.75rem] font-medium uppercase tracking-[0.1em] text-ivory hover:bg-olive"
              >
                <RefreshCw size={14} />
                Retry
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="border border-border bg-surface px-6 py-16 text-center">
              <Heart
                size={28}
                strokeWidth={1.35}
                aria-hidden="true"
                className="mx-auto text-olive"
              />
              <h2 className="mt-3 font-display text-[1.45rem] font-semibold text-charcoal">
                Your wishlist is currently empty
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-[0.9rem] text-muted">
                Tap the heart icon on any product to save it to your account.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button to="/search" variant="primary" showArrow>
                  Browse Products
                </Button>
                <Button to="/account" variant="outline">
                  My Account
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-5 lg:gap-x-5">
              {products.map((product) => {
                const busy = isPending(product.id);
                return (
                  <div key={product.id} className="flex flex-col">
                    <ProductCard product={product} />
                    <button
                      type="button"
                      disabled={busy}
                      aria-busy={busy || undefined}
                      onClick={() => void removeFromWishlist(product.id)}
                      className="mt-2 inline-flex min-h-[34px] cursor-pointer items-center justify-center gap-1.5 border border-border bg-surface px-3 text-[0.72rem] font-medium uppercase tracking-[0.08em] text-muted transition-colors hover:border-error hover:text-error disabled:cursor-wait disabled:opacity-60"
                    >
                      {busy ? (
                        <Loader2
                          size={12}
                          strokeWidth={1.8}
                          aria-hidden="true"
                          className="animate-spin motion-reduce:animate-none"
                        />
                      ) : (
                        <Trash2 size={12} strokeWidth={1.6} aria-hidden="true" />
                      )}
                      {busy ? "Removing..." : "Remove"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}

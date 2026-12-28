import { useState } from "react";
import { Heart } from "lucide-react";
import { useParams } from "react-router-dom";
import { PRODUCTS, formatINR, getProductBySlug } from "../data/products";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { ProductCard } from "../components/common/ProductCard";

export function ProductDetail() {
  const { slug = "" } = useParams<{ slug: string }>();
  const product = getProductBySlug(slug);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [wishlisted, setWishlisted] = useState(false);
  const [notice, setNotice] = useState(false);

  if (!product) {
    return (
      <section className="py-24">
        <Container className="text-center">
          <p className="editorial-label text-olive">Not Found</p>
          <h1 className="mt-3 font-display text-[clamp(2.2rem,5vw,4rem)] font-medium text-charcoal">
            Piece unavailable
          </h1>
          <p className="mx-auto mt-4 max-w-md text-[0.95rem] text-muted">
            We could not find that product in the current storefront preview.
          </p>
          <div className="mt-8">
            <Button to="/" variant="primary" showArrow>
              Return Home
            </Button>
          </div>
        </Container>
      </section>
    );
  }

  const related = PRODUCTS.filter((item) => item.id !== product.id).slice(0, 4);
  const activeSize = selectedSize ?? product.sizes[0] ?? null;

  return (
    <section className="py-10 sm:py-16 lg:py-20">
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Photography */}
          <div className="lg:col-span-7">
            <div className="aspect-[3/4] overflow-hidden bg-ivory-soft">
              <img
                src={product.image}
                alt={product.alt}
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="editorial-label text-olive">{product.subtitle}</p>
            <h1 className="mt-3 font-display text-[clamp(2rem,4vw,3.1rem)] leading-[1.02] font-medium text-charcoal">
              {product.name}
            </h1>
            <p className="mt-3 font-display text-[1.45rem] text-charcoal tabular-nums">
              {formatINR(product.priceINR)}
            </p>

            <p className="mt-6 text-[0.96rem] leading-[1.75] text-muted">
              {product.description}
            </p>

            {/* Size selector preview */}
            <div className="mt-8">
              <p className="editorial-label mb-3 text-charcoal">Select Size</p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const isSelected = activeSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-h-[44px] min-w-[52px] cursor-pointer border px-4 text-[0.84rem] font-medium transition-colors duration-200 ${
                        isSelected
                          ? "border-charcoal bg-charcoal text-ivory"
                          : "border-border bg-surface text-charcoal hover:border-olive"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 flex items-center gap-3">
              <Button
                variant="primary"
                size="lg"
                onClick={() => setNotice(true)}
                className="flex-1"
              >
                Add to Bag (Preview)
              </Button>
              <button
                type="button"
                aria-pressed={wishlisted}
                aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
                onClick={() => setWishlisted((prev) => !prev)}
                className={`inline-flex h-[48px] w-[48px] shrink-0 cursor-pointer items-center justify-center border transition-colors ${
                  wishlisted
                    ? "border-olive bg-olive text-surface"
                    : "border-border bg-surface text-charcoal hover:border-olive hover:text-olive"
                }`}
              >
                <Heart
                  size={18}
                  strokeWidth={1.6}
                  fill={wishlisted ? "currentColor" : "none"}
                />
              </button>
            </div>

            {notice && (
              <p
                role="status"
                className="mt-4 border-l-2 border-olive bg-surface px-4 py-3 text-[0.85rem] text-charcoal"
              >
                Cart persistence and checkout will be implemented in a future
                phase. Selected preview size: <strong>{activeSize}</strong>.
              </p>
            )}

            <dl className="mt-10 divide-y divide-border border-t border-b border-border text-[0.88rem]">
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted">Composition</dt>
                <dd className="text-right font-medium text-charcoal">
                  {product.composition}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-muted">Palette</dt>
                <dd className="text-right font-medium text-charcoal">
                  {product.colors.map((c) => c.name).join(", ")}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Related preview */}
        <div className="mt-20 border-t border-border pt-14">
          <h2 className="mb-8 font-display text-[1.9rem] font-medium text-charcoal">
            You may also explore
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

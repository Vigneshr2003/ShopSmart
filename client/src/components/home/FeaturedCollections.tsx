import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import collectionMen480 from "../../assets/images/optimized/collection-men-480.webp";
import collectionMen768 from "../../assets/images/optimized/collection-men-768.webp";
import collectionMen1200 from "../../assets/images/optimized/collection-men-1200.webp";
import collectionWomen480 from "../../assets/images/optimized/collection-women-480.webp";
import collectionWomen768 from "../../assets/images/optimized/collection-women-768.webp";
import collectionWomen1200 from "../../assets/images/optimized/collection-women-1200.webp";
import shopTheLook480 from "../../assets/images/optimized/shop-the-look-480.webp";
import shopTheLook768 from "../../assets/images/optimized/shop-the-look-768.webp";
import shopTheLook1200 from "../../assets/images/optimized/shop-the-look-1200.webp";
import { resolveImageUrl } from "../../lib/api";
import { formatINR } from "../../lib/productsApi";
import { useProducts } from "../../hooks/useProducts";
import { Container } from "../common/Container";

gsap.registerPlugin(ScrollTrigger);

export function FeaturedCollections() {
  const deckRef = useRef<HTMLElement>(null);
  const { products: lookPieces } = useProducts({ trending: true, limit: 4 });

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || !deckRef.current) {
      return;
    }

    const mm = gsap.matchMedia();

    // Mobile: smooth vertical mask reveal per collection card.
    mm.add("(max-width: 1023px)", () => {
      const ctx = gsap.context(() => {
        const cards = gsap.utils.toArray<HTMLElement>(
          "[data-stack-card]",
          deckRef.current,
        );
        cards.forEach((card) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: "power3.out",
              scrollTrigger: {
                trigger: card,
                start: "top 88%",
                once: true,
              },
            },
          );
        });
      }, deckRef);

      return () => ctx.revert();
    });

    // Desktop: sticky stacking deck with scrubbed depth compression.
    mm.add("(min-width: 1024px)", () => {
      const ctx = gsap.context(() => {
        const cards = gsap.utils.toArray<HTMLElement>(
          "[data-stack-card]",
          deckRef.current,
        );

        cards.forEach((card, index) => {
          const nextCard = cards[index + 1];
          if (!nextCard) {
            return;
          }

          gsap.to(card, {
            scale: 0.94 - (cards.length - 2 - index) * 0.015,
            opacity: 0.84,
            transformOrigin: "center top",
            ease: "none",
            scrollTrigger: {
              trigger: nextCard,
              start: "top 88%",
              end: "top 16%",
              scrub: true,
            },
          });
        });
      }, deckRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={deckRef}
      aria-label="Featured collections"
      className="border-t border-border bg-ivory py-8 sm:py-10 lg:py-12"
    >
      <Container>
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-[clamp(1.4rem,2.3vw,1.95rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-charcoal">
            Featured Collections
          </h2>
          <p className="text-[0.82rem] text-muted">
            Curated picks across menswear, womenswear, and styled outfits
          </p>
        </div>

        <div className="flex flex-col gap-5 sm:gap-6 lg:gap-8">
          {/* Card 01 — Men's Collection */}
          <div
            data-stack-card
            className="lg:sticky lg:top-[calc(var(--spacing-navbar)+1rem)] lg:z-10 will-change-transform"
          >
            <Link
              to="/men"
              aria-label="Shop Men's Collection"
              className="group grid grid-cols-1 overflow-hidden rounded-[16px] bg-charcoal text-ivory transition-shadow duration-300 lg:min-h-[420px] lg:grid-cols-12 lg:rounded-[20px] lg:shadow-[0_-18px_40px_-28px_rgba(32,34,31,0.45)]"
            >
              <div className="order-2 flex flex-col justify-between p-5 sm:p-7 lg:order-1 lg:col-span-6 lg:p-9">
                <span className="editorial-label text-[0.62rem] text-olive-light">
                  Men
                </span>

                <div className="mt-2 mb-4 lg:my-0">
                  <h3 className="font-display text-[clamp(1.5rem,2.8vw,2.65rem)] leading-[1.04] font-semibold tracking-[-0.03em] text-ivory">
                    Men&apos;s Collection
                  </h3>
                  <p className="mt-2 max-w-md text-[0.86rem] leading-[1.55] text-ivory/78 sm:text-[0.9rem]">
                    Relaxed wool overshirts, breathable cotton poplin shirts,
                    and double-pleated trousers built for everyday comfort.
                  </p>
                </div>

                <span className="inline-flex w-fit items-center gap-2 border border-ivory/40 px-4 py-2 text-[0.72rem] font-medium uppercase tracking-[0.1em] text-ivory transition-colors duration-300 group-hover:border-olive group-hover:bg-olive lg:px-5 lg:py-2.5">
                  Shop Men
                  <ArrowRight
                    size={14}
                    strokeWidth={1.65}
                    className="transition-transform duration-250 group-hover:translate-x-1"
                  />
                </span>
              </div>

              <div className="order-1 aspect-[4/5] max-h-[380px] overflow-hidden bg-charcoal-soft sm:aspect-[4/3] lg:order-2 lg:col-span-6 lg:aspect-auto lg:max-h-[440px] lg:h-full">
                <img
                  src={collectionMen1200}
                  srcSet={`${collectionMen480} 480w, ${collectionMen768} 768w, ${collectionMen1200} 864w`}
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  alt="Men's Collection charcoal wool overcoat over ivory poplin shirt"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
              </div>
            </Link>
          </div>

          {/* Card 02 — Women's Collection */}
          <div
            data-stack-card
            className="lg:sticky lg:top-[calc(var(--spacing-navbar)+2.25rem)] lg:z-20 will-change-transform"
          >
            <Link
              to="/women"
              aria-label="Shop Women's Collection"
              className="group grid grid-cols-1 overflow-hidden rounded-[16px] bg-olive text-ivory transition-shadow duration-300 lg:min-h-[420px] lg:grid-cols-12 lg:rounded-[20px] lg:shadow-[0_-18px_40px_-28px_rgba(32,34,31,0.4)]"
            >
              <div className="order-2 flex flex-col justify-between p-5 sm:p-7 lg:order-1 lg:col-span-6 lg:p-9">
                <span className="editorial-label text-[0.62rem] text-ivory/82">
                  Women
                </span>

                <div className="mt-2 mb-4 lg:my-0">
                  <h3 className="font-display text-[clamp(1.5rem,2.8vw,2.65rem)] leading-[1.04] font-semibold tracking-[-0.03em] text-ivory">
                    Women&apos;s Collection
                  </h3>
                  <p className="mt-2 max-w-md text-[0.86rem] leading-[1.55] text-ivory/86 sm:text-[0.9rem]">
                    Lightweight linen dresses, soft merino knit tops, and
                    structured leather bags made for effortless styling.
                  </p>
                </div>

                <span className="inline-flex w-fit items-center gap-2 border border-ivory/45 px-4 py-2 text-[0.72rem] font-medium uppercase tracking-[0.1em] text-ivory transition-colors duration-300 group-hover:border-ivory group-hover:bg-ivory group-hover:text-charcoal lg:px-5 lg:py-2.5">
                  Shop Women
                  <ArrowRight
                    size={14}
                    strokeWidth={1.65}
                    className="transition-transform duration-250 group-hover:translate-x-1"
                  />
                </span>
              </div>

              <div className="order-1 aspect-[4/5] max-h-[380px] overflow-hidden bg-olive-deep sm:aspect-[4/3] lg:order-2 lg:col-span-6 lg:aspect-auto lg:max-h-[440px] lg:h-full">
                <img
                  src={collectionWomen1200}
                  srcSet={`${collectionWomen480} 480w, ${collectionWomen768} 768w, ${collectionWomen1200} 864w`}
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  alt="Women's Collection ivory linen dress and olive leather shoulder bag"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
              </div>
            </Link>
          </div>

          {/* Card 03 — Shop The Look */}
          <div
            data-stack-card
            className="lg:sticky lg:top-[calc(var(--spacing-navbar)+3.5rem)] lg:z-30 will-change-transform"
          >
            <div className="grid grid-cols-1 overflow-hidden rounded-[16px] border border-border bg-surface text-charcoal lg:min-h-[420px] lg:grid-cols-12 lg:rounded-[20px] lg:shadow-[0_-18px_40px_-28px_rgba(32,34,31,0.3)]">
              <div className="aspect-[4/5] max-h-[380px] overflow-hidden bg-ivory-soft sm:aspect-[4/3] lg:col-span-5 lg:aspect-auto lg:max-h-[440px] lg:h-full">
                <img
                  src={shopTheLook1200}
                  srcSet={`${shopTheLook480} 480w, ${shopTheLook768} 768w, ${shopTheLook1200} 864w`}
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  alt="Styled outfit featuring ivory poplin shirt, olive knit, charcoal wide-leg trousers, loafers, and sunglasses"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-7 lg:p-9">
                <div>
                  <span className="editorial-label text-[0.62rem] text-olive">
                    Shop the Look
                  </span>
                  <h3 className="mt-1 font-display text-[clamp(1.45rem,2.6vw,2.2rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-charcoal">
                    Get the complete outfit.
                  </h3>
                  <p className="mt-1 max-w-lg text-[0.86rem] leading-[1.5] text-muted">
                    Shop every individual piece featured in this look below.
                  </p>
                </div>

                <ul className="mt-4 divide-y divide-border border-t border-b border-border lg:mt-5">
                  {lookPieces.map((product) => (
                    <li key={product.id}>
                      <Link
                        to={`/products/${product.slug}`}
                        className="group flex items-center gap-3.5 py-2.5 sm:gap-4 sm:py-3"
                      >
                        <div className="h-14 w-11 shrink-0 overflow-hidden bg-ivory-soft sm:w-12">
                          <img
                            src={resolveImageUrl(product.thumbnail)}
                            alt={product.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.06]"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="editorial-label text-[0.6rem] text-olive">
                            {product.subcategory}
                          </p>
                          <p className="truncate text-[0.9rem] font-medium text-charcoal transition-colors group-hover:text-olive sm:text-[0.94rem]">
                            {product.title}
                          </p>
                        </div>
                        <span className="shrink-0 text-[0.84rem] font-medium text-charcoal tabular-nums sm:text-[0.86rem]">
                          {formatINR(
                            product.discountPercentage > 0
                              ? product.salePrice
                              : product.price,
                          )}
                        </span>
                        <ArrowRight
                          size={15}
                          strokeWidth={1.6}
                          className="shrink-0 text-muted transition-all duration-200 group-hover:translate-x-1 group-hover:text-olive"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

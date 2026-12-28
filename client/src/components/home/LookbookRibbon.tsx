import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import heroMen1200 from "../../assets/images/optimized/hero-men-1200.webp";
import heroWomen1200 from "../../assets/images/optimized/hero-women-1200.webp";
import collectionMen768 from "../../assets/images/optimized/collection-men-768.webp";
import collectionWomen768 from "../../assets/images/optimized/collection-women-768.webp";
import shopTheLook768 from "../../assets/images/optimized/shop-the-look-768.webp";
import catShoes768 from "../../assets/images/optimized/cat-shoes-768.webp";
import womenDresses768 from "../../assets/images/optimized/women-dresses-768.webp";
import catTrousers768 from "../../assets/images/optimized/cat-trousers-768.webp";
import { Container } from "../common/Container";

gsap.registerPlugin(ScrollTrigger);

interface RibbonItem {
  readonly id: string;
  readonly label: string;
  readonly subtitle: string;
  readonly to: string;
  readonly image: string;
  readonly alt: string;
  readonly imgPosition: string;
}

const RIBBON_ITEMS: readonly RibbonItem[] = [
  {
    id: "rb-1",
    label: "Wool Overshirts",
    subtitle: "Men",
    to: "/men/clothing/shirts",
    image: heroMen1200,
    alt: "Men's olive wool overshirt",
    imgPosition: "object-[72%_20%]",
  },
  {
    id: "rb-2",
    label: "Tailored Coats",
    subtitle: "Men",
    to: "/men",
    image: collectionMen768,
    alt: "Men's charcoal wool overcoat",
    imgPosition: "object-top",
  },
  {
    id: "rb-3",
    label: "Trench Coats",
    subtitle: "Women",
    to: "/women",
    image: heroWomen1200,
    alt: "Women's warm ivory tailored trench coat",
    imgPosition: "object-[74%_18%]",
  },
  {
    id: "rb-4",
    label: "Linen Dresses",
    subtitle: "Women",
    to: "/women/clothing/dresses",
    image: womenDresses768,
    alt: "Women's olive linen column dress",
    imgPosition: "object-top",
  },
  {
    id: "rb-5",
    label: "Complete Outfits",
    subtitle: "Women",
    to: "/women",
    image: shopTheLook768,
    alt: "Coordinated editorial outfit",
    imgPosition: "object-top",
  },
  {
    id: "rb-6",
    label: "Pleated Trousers",
    subtitle: "Men",
    to: "/men/clothing/trousers",
    image: catTrousers768,
    alt: "Men's double-pleated charcoal wool trousers",
    imgPosition: "object-center",
  },
  {
    id: "rb-7",
    label: "Leather Loafers",
    subtitle: "Footwear",
    to: "/men/footwear/shoes",
    image: catShoes768,
    alt: "Matte black leather penny loafers",
    imgPosition: "object-center",
  },
  {
    id: "rb-8",
    label: "Summer Linen",
    subtitle: "Women",
    to: "/women/clothing/dresses",
    image: collectionWomen768,
    alt: "Women's ivory linen dress and olive leather bag",
    imgPosition: "object-top",
  },
] as const;

/**
 * Trending Now gallery strip:
 * - Uniform 3:4 aspect ratio across every card for razor-sharp visual alignment
 * - Desktop: scroll-scrubbed horizontal drift with subtle center focus scaling
 * - Mobile/Tablet: native momentum touch scrolling with snap alignment
 * - Staggered image-mask entrance when scrolled into view
 */
export function LookbookRibbon() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || !sectionRef.current || !trackRef.current) {
      return;
    }

    const mm = gsap.matchMedia();

    // Shared staggered image-mask entrance on scroll.
    mm.add("all", () => {
      const ctx = gsap.context(() => {
        const masks = gsap.utils.toArray<HTMLElement>(
          "[data-ribbon-mask]",
          sectionRef.current,
        );

        gsap.fromTo(
          masks,
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.65,
            stagger: 0.06,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 86%",
              once: true,
            },
          },
        );
      }, sectionRef);

      return () => ctx.revert();
    });

    // Desktop scrubbed horizontal glide + subtle center focus scaling.
    mm.add("(min-width: 1024px)", () => {
      const track = trackRef.current;
      const section = sectionRef.current;
      if (!track || !section) {
        return;
      }

      const cards = gsap.utils.toArray<HTMLElement>("[data-ribbon-card]", track);
      const getMaxShift = () =>
        Math.max(0, track.scrollWidth - window.innerWidth + 120);

      const shiftTween = gsap.to(track, {
        x: () => -getMaxShift(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top 88%",
          end: "bottom 12%",
          scrub: 0.75,
          invalidateOnRefresh: true,
          onUpdate: () => {
            const centerX = window.innerWidth * 0.5;
            for (const card of cards) {
              const rect = card.getBoundingClientRect();
              const cardCenter = rect.left + rect.width * 0.5;
              const dist = Math.abs(cardCenter - centerX);
              const normalized = Math.max(
                0,
                1 - dist / (window.innerWidth * 0.58),
              );
              const scale = 0.92 + normalized * 0.09;
              const opacity = 0.76 + normalized * 0.24;
              card.style.transform = `scale(${scale.toFixed(3)})`;
              card.style.opacity = opacity.toFixed(3);
            }
          },
        },
      });

      return () => {
        shiftTween.scrollTrigger?.kill();
        shiftTween.kill();
        for (const card of cards) {
          card.style.transform = "";
          card.style.opacity = "";
        }
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Trending this season"
      className="overflow-hidden border-b border-border bg-ivory py-8 sm:py-10 lg:py-12"
    >
      <Container className="mb-4 flex items-baseline justify-between gap-4 sm:mb-5">
        <h2 className="font-display text-[clamp(1.65rem,3vw,2.35rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-charcoal">
          Trending Now
        </h2>
        <p className="text-[0.8rem] text-muted lg:text-[0.84rem]">
          <span className="lg:hidden">Swipe to explore</span>
          <span className="hidden lg:inline">Scroll to browse the season edit</span>
        </p>
      </Container>

      <div className="no-scrollbar snap-x snap-mandatory overflow-x-auto px-4 sm:px-6 lg:overflow-visible lg:px-12">
        <div
          ref={trackRef}
          className="flex w-max items-stretch gap-3.5 pb-1 sm:gap-5 lg:gap-6 lg:py-2 lg:will-change-transform"
        >
          {RIBBON_ITEMS.map((item) => (
            <Link
              key={item.id}
              to={item.to}
              data-ribbon-card
              className="group relative flex w-[60vw] max-w-[248px] shrink-0 origin-center snap-start flex-col sm:w-[34vw] sm:max-w-[270px] lg:w-[22vw] lg:max-w-[310px]"
            >
              <div
                data-ribbon-mask
                className="relative aspect-[3/4] w-full overflow-hidden bg-ivory-soft will-change-[clip-path]"
              >
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.055] ${item.imgPosition}`}
                />
                <span className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-ivory/94 px-3 py-1 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-charcoal opacity-0 translate-y-1 transition-all duration-250 group-hover:translate-y-0 group-hover:opacity-100">
                  Shop
                  <ArrowUpRight size={12} strokeWidth={1.7} />
                </span>
              </div>

              <div className="mt-2.5 flex items-baseline justify-between gap-2 border-b border-border pb-2 transition-colors duration-200 group-hover:border-olive">
                <h3 className="truncate text-[0.94rem] font-medium text-charcoal transition-colors group-hover:text-olive">
                  {item.label}
                </h3>
                <span className="shrink-0 text-[0.76rem] text-muted">
                  {item.subtitle}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

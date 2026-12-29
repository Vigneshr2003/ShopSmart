import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import heroMen1200 from "../../assets/images/optimized/hero-men-1200.webp";
import shopTheLook480 from "../../assets/images/optimized/shop-the-look-480.webp";
import shopTheLook768 from "../../assets/images/optimized/shop-the-look-768.webp";
import shopTheLook1200 from "../../assets/images/optimized/shop-the-look-1200.webp";
import catShoes480 from "../../assets/images/optimized/cat-shoes-480.webp";
import catShoes768 from "../../assets/images/optimized/cat-shoes-768.webp";
import { AnimatedHeading } from "../common/AnimatedHeading";
import { Container } from "../common/Container";

gsap.registerPlugin(ScrollTrigger);

const STYLE_CATEGORIES = [
  {
    id: "mens-clothing",
    label: "Contemporary Men's Clothing",
    note: "Tailored overshirts, crisp poplin, and wool trousers.",
    to: "/men",
    image: heroMen1200,
    alt: "Contemporary menswear featuring a muted olive wool overshirt and charcoal trousers",
    aspect: "aspect-[4/3]",
    span: "lg:col-span-7",
    position: "object-[72%_20%]",
  },
  {
    id: "womens-fashion",
    label: "Modern Women's Fashion",
    note: "Effortless silhouettes styled in ivory, charcoal, and olive.",
    to: "/women",
    image: shopTheLook1200,
    srcSet: `${shopTheLook480} 480w, ${shopTheLook768} 768w, ${shopTheLook1200} 864w`,
    alt: "Modern womenswear full outfit in crisp ivory poplin, olive knit, and charcoal wool trousers",
    aspect: "aspect-[3/4]",
    span: "lg:col-span-5 lg:row-span-2",
    position: "object-top",
  },
  {
    id: "footwear-accessories",
    label: "Footwear & Accessories",
    note: "Minimal leather loafers, bags, and everyday finishing touches.",
    to: "/men/footwear/shoes",
    image: catShoes768,
    srcSet: `${catShoes480} 480w, ${catShoes768} 768w`,
    alt: "Handmade matte black calfskin penny loafers resting on travertine limestone",
    aspect: "aspect-[16/10]",
    span: "lg:col-span-7",
    position: "object-center",
  },
] as const;

export function EverydayStyle() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || !sectionRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const masks = gsap.utils.toArray<HTMLElement>(
        "[data-style-mask]",
        sectionRef.current,
      );
      gsap.fromTo(
        masks,
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.72,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            once: true,
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Designed around everyday style"
      className="bg-ivory py-10 sm:py-14 lg:py-18"
    >
      <Container>
        <div className="mb-6 flex flex-col gap-2 sm:mb-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="editorial-label mb-1.5 text-[0.625rem] text-olive">Categories</p>
            <AnimatedHeading
              as="h2"
              lines={["Designed around", "everyday style."]}
              className="font-display text-[clamp(1.65rem,3vw,2.5rem)] leading-[1.04] font-semibold tracking-[-0.03em] text-charcoal"
            />
          </div>
          <p className="max-w-sm text-[0.92rem] leading-[1.6] text-muted">
            Coordinated essentials across clothing, footwear, and accessories.
          </p>
        </div>

        {/* Asymmetrical 3-Photo Editorial Composition */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-7">
          {STYLE_CATEGORIES.map((item) => (
            <Link
              key={item.id}
              to={item.to}
              className={`group flex flex-col ${item.span}`}
            >
              <div
                data-style-mask
                className={`relative w-full overflow-hidden bg-ivory-soft will-change-[clip-path] ${item.aspect} ${
                  item.id === "womens-fashion" ? "lg:aspect-auto lg:flex-1" : ""
                }`}
              >
                <img
                  src={item.image}
                  srcSet={"srcSet" in item ? item.srcSet : undefined}
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045] ${item.position}`}
                />
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-4 border-b border-border pb-2.5 transition-colors duration-200 group-hover:border-olive">
                <div>
                  <h3 className="font-display text-[1.22rem] font-medium text-charcoal transition-colors group-hover:text-olive sm:text-[1.35rem]">
                    {item.label}
                  </h3>
                  <p className="mt-0.5 text-[0.84rem] text-muted">{item.note}</p>
                </div>
                <ArrowUpRight
                  size={17}
                  strokeWidth={1.6}
                  aria-hidden="true"
                  className="shrink-0 text-charcoal/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-olive"
                />
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

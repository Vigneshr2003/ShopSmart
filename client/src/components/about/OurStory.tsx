import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import collectionMen480 from "../../assets/images/optimized/collection-men-480.webp";
import collectionMen768 from "../../assets/images/optimized/collection-men-768.webp";
import collectionMen1200 from "../../assets/images/optimized/collection-men-1200.webp";
import womenDresses480 from "../../assets/images/optimized/women-dresses-480.webp";
import womenDresses768 from "../../assets/images/optimized/women-dresses-768.webp";
import { AnimatedHeading } from "../common/AnimatedHeading";
import { Container } from "../common/Container";

gsap.registerPlugin(ScrollTrigger);

export function OurStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const photoLeftRef = useRef<HTMLDivElement>(null);
  const photoRightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || !sectionRef.current) {
      return;
    }

    const mm = gsap.matchMedia();

    // Shared staggered image mask reveal.
    mm.add("all", () => {
      const ctx = gsap.context(() => {
        const masks = gsap.utils.toArray<HTMLElement>(
          "[data-story-mask]",
          sectionRef.current,
        );
        gsap.fromTo(
          masks,
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.78,
            stagger: 0.14,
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
    });

    // Subtle independent opposing parallax on desktop only.
    mm.add("(min-width: 1024px)", () => {
      const ctx = gsap.context(() => {
        if (photoLeftRef.current) {
          gsap.fromTo(
            photoLeftRef.current,
            { y: 24 },
            {
              y: -24,
              ease: "none",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }

        if (photoRightRef.current) {
          gsap.fromTo(
            photoRightRef.current,
            { y: -20 },
            {
              y: 26,
              ease: "none",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Our story"
      className="overflow-x-clip bg-ivory py-10 sm:py-14 lg:py-18"
    >
      <Container>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Editorial Story Copy */}
          <div className="lg:col-span-5">
            <p className="editorial-label mb-2 text-[0.625rem] text-olive">Our Story</p>
            <AnimatedHeading
              as="h2"
              lines={["Style begins", "with you."]}
              className="font-display text-[clamp(1.75rem,3.3vw,2.75rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-charcoal"
            />
            <div className="mt-4 space-y-3 text-[0.92rem] leading-[1.68] text-muted">
              <p>
                ShopSmart is built around a straightforward idea: finding
                clothes you love should feel effortless, calm, and personal.
                Instead of overwhelming shelves, we focus on clean silhouettes
                and balanced colour palettes you can reach for every day.
              </p>
              <p>
                From tailored menswear to relaxed womenswear and understated
                accessories, every collection is arranged to help you build a
                wardrobe that reflects who you are—not just what is trending
                today.
              </p>
            </div>
          </div>

          {/* Asymmetrical Dual Photography */}
          <div className="grid grid-cols-12 items-start gap-4 sm:gap-6 lg:col-span-7">
            <div ref={photoLeftRef} className="col-span-7 will-change-transform">
              <div
                data-story-mask
                className="aspect-[3/4] overflow-hidden bg-ivory-soft will-change-[clip-path]"
              >
                <img
                  src={collectionMen1200}
                  srcSet={`${collectionMen480} 480w, ${collectionMen768} 768w, ${collectionMen1200} 864w`}
                  sizes="(max-width: 1024px) 58vw, 34vw"
                  alt="Male model wearing an unstructured charcoal wool overcoat over an ivory cotton shirt"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>

            <div
              ref={photoRightRef}
              className="col-span-5 mt-8 will-change-transform sm:mt-14 lg:mt-20"
            >
              <div
                data-story-mask
                className="aspect-[3/4] overflow-hidden bg-ivory-soft will-change-[clip-path]"
              >
                <img
                  src={womenDresses768}
                  srcSet={`${womenDresses480} 480w, ${womenDresses768} 768w`}
                  sizes="(max-width: 1024px) 40vw, 22vw"
                  alt="Female model wearing a minimalist muted olive linen midi column dress"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

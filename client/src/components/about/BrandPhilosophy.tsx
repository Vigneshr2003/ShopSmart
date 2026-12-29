import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Container } from "../common/Container";

gsap.registerPlugin(ScrollTrigger);

const MANIFESTO_WORDS = [
  "Fashion",
  "should",
  "feel",
  "like",
  "you.",
] as const;

const PRINCIPLES = [
  {
    index: "01",
    title: "Individual expression",
    description: "Discover styles that reflect your personality.",
  },
  {
    index: "02",
    title: "Thoughtful selection",
    description: "Explore a carefully organized collection of fashion essentials.",
  },
  {
    index: "03",
    title: "Effortless shopping",
    description: "Enjoy a clear, intuitive shopping experience.",
  },
] as const;

/**
 * Charcoal polarity storytelling band inspired by rngs.co/about:
 * - Scrubbed word-by-word illumination on the central manifesto headline
 * - Animated horizontal hairline rules drawing open across each principle row
 * - Copy stays legible even before animations trigger (minimum contrast maintained)
 */
export function BrandPhilosophy() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || !sectionRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>(
        "[data-manifesto-word]",
        sectionRef.current,
      );

      // Scroll-scrubbed illumination across the headline words.
      gsap.fromTo(
        words,
        { opacity: 0.34 },
        {
          opacity: 1,
          stagger: 0.14,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 74%",
            end: "top 24%",
            scrub: 0.5,
          },
        },
      );

      const rules = gsap.utils.toArray<HTMLElement>(
        "[data-principle-rule]",
        sectionRef.current,
      );
      gsap.fromTo(
        rules,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.65,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "[data-principles-list]",
            start: "top 82%",
            once: true,
          },
        },
      );

      const rows = gsap.utils.toArray<HTMLElement>(
        "[data-principle-row]",
        sectionRef.current,
      );
      gsap.fromTo(
        rows,
        { y: 18, opacity: 0.2 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "[data-principles-list]",
            start: "top 82%",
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
      aria-label="Our philosophy"
      className="bg-charcoal py-12 text-ivory sm:py-16 lg:py-20"
    >
      <Container>
        <p className="editorial-label mb-3 text-[0.625rem] text-olive-light">Our Philosophy</p>

        {/* Scroll-illuminated Manifesto Headline */}
        <h2 className="max-w-3xl font-display text-[clamp(1.9rem,4.4vw,3.75rem)] leading-[0.98] font-semibold tracking-[-0.035em] text-ivory">
          {MANIFESTO_WORDS.map((word) => (
            <span
              key={word}
              data-manifesto-word
              className="mr-[0.22em] inline-block"
            >
              {word}
            </span>
          ))}
        </h2>

        {/* Hairline-divided Principles (no boxed cards) */}
        <div data-principles-list className="mt-12 lg:mt-16">
          {PRINCIPLES.map((principle) => (
            <div key={principle.index} className="relative">
              <span
                data-principle-rule
                aria-hidden="true"
                className="block h-px w-full origin-left bg-ivory/22"
              />
              <div
                data-principle-row
                className="grid grid-cols-1 gap-3 py-7 sm:grid-cols-12 sm:items-baseline sm:gap-6 lg:py-9"
              >
                <span className="editorial-label text-olive-light sm:col-span-2">
                  {principle.index}
                </span>
                <h3 className="font-display text-[clamp(1.45rem,2.6vw,2.15rem)] leading-[1.1] font-medium text-ivory sm:col-span-5">
                  {principle.title}
                </h3>
                <p className="text-[0.94rem] leading-[1.6] text-ivory/72 sm:col-span-5 sm:text-[0.98rem]">
                  {principle.description}
                </p>
              </div>
            </div>
          ))}
          <span aria-hidden="true" className="block h-px w-full bg-ivory/22" />
        </div>
      </Container>
    </section>
  );
}

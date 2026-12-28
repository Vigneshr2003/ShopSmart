import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import heroWomen1200 from "../../assets/images/optimized/hero-women-1200.webp";
import heroWomen1920 from "../../assets/images/optimized/hero-women-1920.webp";
import heroWomenMob480 from "../../assets/images/optimized/hero-women-mobile-480.webp";
import heroWomenMob768 from "../../assets/images/optimized/hero-women-mobile-768.webp";
import { MOTION_EASE } from "../../config/motion";
import { Container } from "../common/Container";

gsap.registerPlugin(ScrollTrigger);

const HEADLINE_LINES = ["More than fashion.", "Made for expression."] as const;

export function AboutHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || !sectionRef.current || !mediaRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.to(mediaRef.current, {
        scale: 1.09,
        yPercent: 7,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="About ShopSmart"
      className="relative flex min-h-[72svh] w-full items-end overflow-hidden bg-charcoal sm:min-h-[76svh] lg:min-h-[82svh] lg:items-center"
    >
      {/* Full-bleed campaign background with GSAP scroll-linked depth */}
      <motion.div
        initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
        animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
        transition={{ duration: 0.82, ease: MOTION_EASE.curtain }}
        className="absolute inset-0 will-change-[clip-path]"
      >
        <div
          ref={mediaRef}
          className="h-full w-full will-change-transform"
        >
          <picture className="block h-full w-full">
            <source
              media="(min-width: 1024px)"
              srcSet={`${heroWomen1200} 1200w, ${heroWomen1920} 1344w`}
              sizes="100vw"
            />
            <source
              srcSet={`${heroWomenMob480} 480w, ${heroWomenMob768} 768w`}
              sizes="100vw"
            />
            <img
              src={heroWomen1920}
              alt="Contemporary fashion campaign model in a warm ivory tailored coat on a sunlit architectural terrace"
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              className="h-full w-full object-cover object-top lg:object-[74%_20%]"
            />
          </picture>
        </div>

        {/* Balanced directional scrim for clean contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/30 to-charcoal/12 lg:bg-gradient-to-r lg:from-charcoal/74 lg:via-charcoal/32 lg:to-transparent"
        />
      </motion.div>

      {/* Overlaid Editorial Copy */}
      <Container className="relative z-10 pb-12 pt-24 sm:pb-16 lg:py-20">
        <div className="max-w-3xl text-ivory">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14, ease: MOTION_EASE.editorial }}
            className="editorial-label mb-4 flex items-center gap-3 text-ivory/88"
          >
            <span className="inline-block h-px w-8 bg-olive-light" aria-hidden="true" />
            About ShopSmart
          </motion.p>

          <h1 className="font-display text-[clamp(2.35rem,6.4vw,5.4rem)] leading-[0.94] font-semibold tracking-[-0.04em] text-ivory">
            {HEADLINE_LINES.map((line, index) => (
              <span key={line} className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  initial={{ y: "106%" }}
                  animate={{ y: "0%" }}
                  transition={{
                    duration: 0.72,
                    delay: 0.18 + index * 0.09,
                    ease: MOTION_EASE.curtain,
                  }}
                  className="block will-change-transform"
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.42, ease: MOTION_EASE.editorial }}
            className="mt-5 max-w-xl text-[0.96rem] leading-[1.68] text-ivory/88 sm:text-[1.06rem]"
          >
            ShopSmart brings together contemporary fashion and everyday
            essentials, helping you discover a style that feels uniquely yours.
          </motion.p>
        </div>
      </Container>
    </section>
  );
}

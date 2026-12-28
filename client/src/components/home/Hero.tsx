import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { HERO_SLIDES } from "../../data/hero";
import {
  HERO_AUTOPLAY_MS,
  MOTION_DURATION,
  MOTION_EASE,
} from "../../config/motion";
import { useIntroStatus } from "../../hooks/useIntroContext";
import { Button } from "../common/Button";
import { Container } from "../common/Container";

/**
 * Full-bleed campaign hero carousel:
 * - Edge-to-edge photography using <picture> for dedicated mobile portrait crops
 * - Layered headline, description, and CTA buttons positioned over the image
 * - Auto-rotates between Men and Women campaigns every 2 seconds (configurable),
 *   pausing automatically on hover, keyboard focus, interaction, or reduced motion
 * - Directional clipping-mask wipe transition + preloading next slide
 * - Touch swipe + manual slide indicators + subtle scroll-linked parallax
 */
export function Hero() {
  const { introComplete } = useIntroStatus();
  const prefersReducedMotion = useReducedMotion();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPaused, setIsPaused] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const autoplayTimerRef = useRef<number | null>(null);

  const totalSlides = HERO_SLIDES.length;
  const activeSlide = HERO_SLIDES[currentIndex] ?? HERO_SLIDES[0];

  const clearAutoplayTimer = useCallback(() => {
    if (autoplayTimerRef.current !== null) {
      window.clearTimeout(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }
  }, []);

  const goToSlide = useCallback(
    (nextIndex: number, dir: 1 | -1) => {
      clearAutoplayTimer();
      setDirection(dir);
      setCurrentIndex((nextIndex + totalSlides) % totalSlides);
    },
    [clearAutoplayTimer, totalSlides],
  );

  const handleNext = useCallback(() => {
    goToSlide(currentIndex + 1, 1);
  }, [currentIndex, goToSlide]);

  const handlePrev = useCallback(() => {
    goToSlide(currentIndex - 1, -1);
  }, [currentIndex, goToSlide]);

  // Preload the upcoming slide image so transitions stay instantaneous.
  useEffect(() => {
    const nextSlide = HERO_SLIDES[(currentIndex + 1) % totalSlides];
    if (!nextSlide) {
      return;
    }
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    const preloader = new Image();
    preloader.src = isDesktop ? nextSlide.desktopImage : nextSlide.mobileImage;
  }, [currentIndex, totalSlides]);

  // Single timeout per slide guarantees exactly HERO_AUTOPLAY_MS (2000ms)
  // with zero overlapping timers and reliable cleanup on unmount or pause.
  useEffect(() => {
    clearAutoplayTimer();
    if (!introComplete || isPaused || prefersReducedMotion) {
      return;
    }

    autoplayTimerRef.current = window.setTimeout(() => {
      setDirection(1);
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, HERO_AUTOPLAY_MS);

    return clearAutoplayTimer;
  }, [
    currentIndex,
    introComplete,
    isPaused,
    prefersReducedMotion,
    totalSlides,
    clearAutoplayTimer,
  ]);

  // Subtle scroll-linked parallax on the campaign photograph.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ["0%", "0%"] : ["0%", "8%"],
  );
  const bgScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1, 1.06],
  );

  const handleTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
    setIsPaused(true);
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLElement>) => {
    const startX = touchStartXRef.current;
    const endX = event.changedTouches[0]?.clientX ?? null;
    touchStartXRef.current = null;

    if (startX !== null && endX !== null) {
      const delta = endX - startX;
      if (Math.abs(delta) > 42) {
        if (delta < 0) {
          handleNext();
        } else {
          handlePrev();
        }
      }
    }
    setIsPaused(false);
  };

  const incomingClip =
    direction === 1 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";

  return (
    <section
      ref={sectionRef}
      aria-label="Featured fashion campaigns"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative flex min-h-[82svh] w-full items-end overflow-hidden bg-charcoal sm:min-h-[84svh] lg:min-h-[calc(100svh-var(--spacing-navbar))] lg:items-center"
    >
      {/* Full-bleed background campaign media with directional mask wipe */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-0 will-change-transform"
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={activeSlide.id}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { clipPath: incomingClip, scale: 1.05 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { clipPath: "inset(0% 0% 0% 0%)", scale: 1 }
            }
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0.92 }}
            transition={{
              duration: prefersReducedMotion ? 0.25 : MOTION_DURATION.heroWipe,
              ease: MOTION_EASE.curtain,
            }}
            className="absolute inset-0 h-full w-full will-change-[clip-path,transform]"
          >
            <picture className="block h-full w-full">
              <source
                media="(min-width: 1024px)"
                srcSet={activeSlide.desktopSrcSet}
                sizes="100vw"
              />
              <source
                srcSet={activeSlide.mobileSrcSet}
                sizes="100vw"
              />
              <img
                src={activeSlide.desktopImage}
                alt={activeSlide.alt}
                loading={currentIndex === 0 ? "eager" : "lazy"}
                decoding={currentIndex === 0 ? "sync" : "async"}
                fetchPriority={currentIndex === 0 ? "high" : "auto"}
                className={`h-full w-full object-cover ${activeSlide.mobileObjectPosition} ${activeSlide.desktopObjectPosition}`}
              />
            </picture>

            {/* Per-slide directional scrim preserving photography brightness */}
            <div
              aria-hidden="true"
              className={`absolute inset-0 ${activeSlide.overlayClass}`}
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Overlaid Editorial Copy & CTAs */}
      <Container className="relative z-10 pb-20 pt-24 sm:pb-24 lg:py-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0 }}
            animate={introComplete ? { opacity: 1 } : { opacity: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.34, ease: MOTION_EASE.editorial }}
            className={`max-w-2xl ${activeSlide.textColorClass}`}
          >
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={introComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.42, delay: 0.06, ease: MOTION_EASE.editorial }}
              className="editorial-label mb-4 flex items-center gap-3 text-ivory/90"
            >
              <span className="inline-block h-px w-8 bg-olive-light" aria-hidden="true" />
              {activeSlide.eyebrow}
            </motion.p>

            <h1 className="font-display text-[clamp(2.45rem,8.4vw,6.8rem)] leading-[0.9] font-semibold tracking-[-0.04em] text-ivory">
              {activeSlide.headlineLines.map((line, lineIdx) => (
                <span key={line} className="block overflow-hidden pb-[0.06em]">
                  <motion.span
                    initial={{ y: "106%" }}
                    animate={introComplete ? { y: "0%" } : { y: "106%" }}
                    transition={{
                      duration: 0.65,
                      delay: 0.1 + lineIdx * 0.08,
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
              animate={introComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.48, delay: 0.24, ease: MOTION_EASE.editorial }}
              className={`mt-4 max-w-md text-[0.95rem] leading-[1.6] sm:mt-5 sm:text-[1.06rem] ${activeSlide.mutedColorClass}`}
            >
              {activeSlide.description}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={introComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.48, delay: 0.34, ease: MOTION_EASE.editorial }}
              className="mt-6 flex flex-wrap items-center gap-3 sm:mt-7"
            >
              <Button to={activeSlide.ctaTo} variant="light" size="lg" showArrow>
                {activeSlide.ctaLabel}
              </Button>
              <Button
                to={activeSlide.secondaryCtaTo}
                variant="outlineLight"
                size="lg"
                showArrow
              >
                {activeSlide.secondaryCtaLabel}
              </Button>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </Container>

      {/* Bottom Campaign Controls & Visible Slide Indicator */}
      <div className="absolute inset-x-0 bottom-0 z-20 border-t border-ivory/15 bg-charcoal/25 backdrop-blur-[2px]">
        <Container className="flex h-12 items-center justify-between gap-4 sm:h-14">
          {/* Slide Selector Tabs */}
          <div
            className="flex items-center gap-5 sm:gap-7"
            role="tablist"
            aria-label="Campaign slides"
          >
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setIsPaused(true);
                    goToSlide(idx, idx > currentIndex ? 1 : -1);
                  }}
                  className={`relative flex cursor-pointer items-center gap-2 py-2 text-[0.7rem] font-medium uppercase tracking-[0.16em] transition-colors duration-200 ${
                    isActive
                      ? "text-ivory"
                      : "text-ivory/60 hover:text-ivory/90"
                  }`}
                >
                  <span>{slide.index}</span>
                  <span>{slide.departmentLabel}</span>
                  {isActive && (
                    <motion.span
                      layoutId="hero-slide-indicator"
                      transition={{ duration: 0.3, ease: MOTION_EASE.editorial }}
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-olive-light"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Manual Previous / Next Arrows */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsPaused(true);
                handlePrev();
              }}
              aria-label="Previous campaign slide"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center text-ivory/80 transition-colors hover:bg-ivory/15 hover:text-ivory"
            >
              <ChevronLeft size={18} strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPaused(true);
                handleNext();
              }}
              aria-label="Next campaign slide"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center text-ivory/80 transition-colors hover:bg-ivory/15 hover:text-ivory"
            >
              <ChevronRight size={18} strokeWidth={1.6} />
            </button>
          </div>
        </Container>
      </div>
    </section>
  );
}

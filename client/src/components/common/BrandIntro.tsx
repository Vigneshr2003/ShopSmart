import { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import { INTRO_TIMING, MOTION_EASE } from "../../config/motion";

interface BrandIntroProps {
  readonly onComplete: () => void;
}

/**
 * High-craft editorial brand intro inspired by organic aperture wipes:
 * 1. Solid charcoal canvas with split horizontal fragments of SHOP / SMART
 *    gliding into sharp typographic registration.
 * 2. Expanding diagonal olive slash + crisp micro-caption.
 * 3. Circular iris aperture wipe bursts smoothly from center to reveal
 *    the live full-bleed campaign hero while the mark subtly zooms outward.
 */
export function BrandIntro({ onComplete }: BrandIntroProps) {
  const [isExiting, setIsExiting] = useState(false);

  const triggerExit = useCallback(() => {
    setIsExiting(true);
  }, []);

  useEffect(() => {
    if (isExiting) {
      return;
    }
    const timer = window.setTimeout(
      triggerExit,
      INTRO_TIMING.holdBeforeExitMs,
    );
    return () => window.clearTimeout(timer);
  }, [isExiting, triggerExit]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        triggerExit();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [triggerExit]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="ShopSmart brand introduction"
      initial={{ clipPath: "circle(150% at 50% 50%)", opacity: 1 }}
      animate={
        isExiting
          ? { clipPath: "circle(0% at 50% 50%)", opacity: 1 }
          : { clipPath: "circle(150% at 50% 50%)", opacity: 1 }
      }
      transition={{
        duration: 0.78,
        ease: MOTION_EASE.curtain,
      }}
      onAnimationComplete={() => {
        if (isExiting) {
          onComplete();
        }
      }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-charcoal text-ivory will-change-[clip-path]"
    >
      {/* Subtle architectural olive frame border pulsing gently on reveal */}
      <motion.span
        aria-hidden="true"
        initial={{ scale: 0.94, opacity: 0 }}
        animate={
          isExiting
            ? { scale: 1.08, opacity: 0 }
            : { scale: 1, opacity: 0.18 }
        }
        transition={{ duration: 0.7, ease: MOTION_EASE.editorial }}
        className="pointer-events-none absolute inset-5 border border-ivory sm:inset-8"
      />

      {/* Centered kinetic fragmented wordmark */}
      <motion.div
        animate={
          isExiting
            ? { scale: 1.24, opacity: 0 }
            : { scale: 1, opacity: 1 }
        }
        transition={{ duration: 0.56, ease: MOTION_EASE.curtain }}
        className="relative flex flex-col items-center px-5 will-change-transform"
      >
        <div className="relative select-none" aria-hidden="true">
          {/* Upper fragment slides from left */}
          <motion.div
            initial={{ x: "-14%", opacity: 0, clipPath: "inset(0% 0% 50% 0%)" }}
            animate={{ x: "0%", opacity: 1, clipPath: "inset(0% 0% 47% 0%)" }}
            transition={{ duration: 0.62, delay: 0.04, ease: MOTION_EASE.curtain }}
            className="font-brand text-[clamp(2.2rem,9.8vw,6.8rem)] leading-none uppercase tracking-[0.04em] text-ivory whitespace-nowrap"
          >
            <span className="font-extrabold">Shop</span>
            <span className="mx-[0.14em] inline-block h-[0.72em] w-[0.09em] skew-x-[-18deg] bg-olive align-baseline" />
            <span className="font-semibold tracking-[0.09em]">Smart</span>
          </motion.div>

          {/* Lower fragment slides from right into crisp registration */}
          <motion.div
            initial={{ x: "14%", opacity: 0, clipPath: "inset(50% 0% 0% 0%)" }}
            animate={{ x: "0%", opacity: 1, clipPath: "inset(47% 0% 0% 0%)" }}
            transition={{ duration: 0.62, delay: 0.12, ease: MOTION_EASE.curtain }}
            className="absolute inset-0 font-brand text-[clamp(2.2rem,9.8vw,6.8rem)] leading-none uppercase tracking-[0.04em] text-ivory whitespace-nowrap"
          >
            <span className="font-extrabold">Shop</span>
            <span className="mx-[0.14em] inline-block h-[0.72em] w-[0.09em] skew-x-[-18deg] bg-olive align-baseline" />
            <span className="font-semibold tracking-[0.09em]">Smart</span>
          </motion.div>
        </div>

        {/* Expanding olive accent rule */}
        <motion.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.45, delay: 0.42, ease: MOTION_EASE.curtain }}
          className="mt-5 h-0.5 w-16 origin-center bg-olive sm:w-24"
        />

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 0.7, y: 0 }}
          transition={{ duration: 0.36, delay: 0.56, ease: MOTION_EASE.editorial }}
          className="editorial-label mt-3.5 text-[0.64rem] text-ivory"
        >
          Men · Women · Accessories
        </motion.p>
      </motion.div>

      <button
        type="button"
        onClick={triggerExit}
        className={`editorial-label fixed right-6 bottom-6 z-10 cursor-pointer text-ivory/55 transition-opacity duration-200 hover:text-ivory focus-visible:text-ivory sm:right-9 sm:bottom-8 ${
          isExiting ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        Skip
      </button>
    </motion.div>
  );
}

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocation } from "react-router-dom";

gsap.registerPlugin(ScrollTrigger);

interface SmoothScrollProviderProps {
  readonly children: ReactNode;
}

/**
 * Provides butter-smooth inertia scrolling via Lenis synchronized directly
 * to GSAP's ticker and ScrollTrigger. Automatically disables under
 * prefers-reduced-motion and resets position crisply on route transitions.
 */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReduced) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.1,
      syncTouch: false,
    });

    lenisRef.current = lenis;

    // Keep ScrollTrigger completely in sync with Lenis virtual scroll position.
    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Reset scroll cleanly when changing pages (preserving hash anchor targets).
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(target, { offset: -80, immediate: true });
        } else {
          target.scrollIntoView({ behavior: "auto" });
        }
        return;
      }
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }

    // Recalculate ScrollTrigger positions after route DOM swap.
    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(refreshId);
  }, [pathname, hash]);

  return <>{children}</>;
}

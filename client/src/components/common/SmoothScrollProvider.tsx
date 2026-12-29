import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocation, useNavigationType } from "react-router-dom";

gsap.registerPlugin(ScrollTrigger);

interface SmoothScrollProviderProps {
  readonly children: ReactNode;
}

/**
 * Provides smooth inertia scrolling via Lenis synced to GSAP ScrollTrigger.
 * - Saves scroll position per route key and restores it on browser/back POP navigation.
 * - Scrolls cleanly to top on forward PUSH navigation (respecting #hash anchors).
 * - Automatically disables under prefers-reduced-motion.
 */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const scrollPositionsRef = useRef<Map<string, number>>(new Map());
  const { pathname, search, hash, key } = useLocation();
  const navigationType = useNavigationType();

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

  // Track current scroll offset for the active location key so back-navigation can restore it.
  useEffect(() => {
    const routeKey = `${key}:${pathname}${search}`;
    const savePosition = () => {
      scrollPositionsRef.current.set(routeKey, window.scrollY);
    };
    window.addEventListener("scroll", savePosition, { passive: true });
    return () => window.removeEventListener("scroll", savePosition);
  }, [key, pathname, search]);

  useEffect(() => {
    const routeKey = `${key}:${pathname}${search}`;

    if (navigationType === "POP") {
      const savedY = scrollPositionsRef.current.get(routeKey);
      if (savedY !== undefined) {
        const restoreTimer = window.setTimeout(() => {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(savedY, { immediate: true });
          } else {
            window.scrollTo({ top: savedY, left: 0, behavior: "auto" });
          }
          ScrollTrigger.refresh();
        }, 100);
        return () => window.clearTimeout(restoreTimer);
      }
    }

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

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(refreshId);
  }, [key, pathname, search, hash, navigationType]);

  return <>{children}</>;
}

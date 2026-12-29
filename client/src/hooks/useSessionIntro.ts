import { useCallback, useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { INTRO_STORAGE_KEY } from "../config/motion";

function readSessionFlag(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function writeSessionFlag(): void {
  try {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, "true");
  } catch {
    // Gracefully skip persistence in private/restricted storage contexts.
  }
}

interface UseSessionIntroResult {
  readonly shouldShowIntro: boolean;
  readonly introComplete: boolean;
  readonly completeIntro: () => void;
}

/**
 * Manages the one-time-per-session brand introduction.
 * - Writes sessionStorage only after completion/skip so React StrictMode
 *   double-mounts never suppress the first visit animation.
 * - Automatically bypasses animation under prefers-reduced-motion.
 */
export function useSessionIntro(): UseSessionIntroResult {
  const prefersReducedMotion = useReducedMotion();

  const [hasSeen, setHasSeen] = useState<boolean>(() => {
    if (typeof window === "undefined") {
      return true;
    }
    return readSessionFlag();
  });

  const completeIntro = useCallback(() => {
    writeSessionFlag();
    setHasSeen(true);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion && !hasSeen) {
      writeSessionFlag();
    }
  }, [prefersReducedMotion, hasSeen]);

  const isHomeEntry =
    typeof window !== "undefined" && window.location.pathname === "/";
  const shouldShowIntro = !hasSeen && !prefersReducedMotion && isHomeEntry;
  const introComplete = !shouldShowIntro;

  return { shouldShowIntro, introComplete, completeIntro };
}

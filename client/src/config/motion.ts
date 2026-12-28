/**
 * Centralized motion tokens aligned with editorial fashion choreography.
 * Uses smooth deceleration curves with zero playful bounce.
 */
export const MOTION_EASE = {
  editorial: [0.22, 1, 0.36, 1] as const,
  curtain: [0.76, 0, 0.24, 1] as const,
  ui: [0.25, 0.1, 0.25, 1] as const,
} as const;

export const MOTION_DURATION = {
  micro: 0.18,
  hover: 0.24,
  menu: 0.3,
  route: 0.24,
  imageReveal: 0.68,
  heroWipe: 0.72,
} as const;

export const INTRO_STORAGE_KEY = "shopsmart:brand-intro-seen";

/**
 * Total introduction choreography stays brisk (~1.85s max):
 * fragment assembly + accent mark -> short hold -> 3-panel staggered shutter lift.
 */
export const INTRO_TIMING = {
  holdBeforeExitMs: 1050,
  panelDuration: 0.68,
  panelStagger: 0.06,
} as const;

export const HERO_AUTOPLAY_MS = 5000;

export const VIEWPORT_CONFIG = {
  once: true,
  amount: 0.16,
} as const;

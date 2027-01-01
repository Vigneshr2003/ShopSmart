import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Outlet, useLocation } from "react-router-dom";
import { MOTION_DURATION, MOTION_EASE } from "../config/motion";
import { Footer } from "../components/layout/Footer";
import { Navbar } from "../components/layout/Navbar";
import { ShopSmartAssistant } from "../components/ai/ShopSmartAssistant";
import { SmoothScrollProvider } from "../components/common/SmoothScrollProvider";

/**
 * Persistent application shell combining:
 * - Butter-smooth Lenis inertia scrolling synced to GSAP ScrollTrigger
 * - Olive hairline scroll-progress indicator
 * - Rounded-sheet main canvas rising over the charcoal Footer curtain on desktop
 */
export function MainLayout() {
  const { pathname } = useLocation();
  const { scrollYProgress } = useScroll();
  const progressScaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <SmoothScrollProvider>
      <div className="flex min-h-svh flex-col bg-charcoal text-charcoal">
        {/* Scroll Progress Hairline */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: progressScaleX }}
          className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-olive"
        />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-charcoal focus:px-4 focus:py-2 focus:text-xs focus:uppercase focus:tracking-[0.16em] focus:text-ivory"
        >
          Skip to main content
        </a>

        <Navbar />

        {/* Rounded bottom sheet glides up over the sticky charcoal footer on desktop.
            Avoid overflow:hidden here so sticky stacking cards inside keep working. */}
        <main
          id="main-content"
          className="relative z-10 flex-1 bg-ivory lg:rounded-b-4xl lg:shadow-[0_28px_60px_-24px_rgba(0,0,0,0.45)]"
        >
          {pathname === "/login" ? (
            <Outlet />
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{
                  duration: MOTION_DURATION.route,
                  ease: MOTION_EASE.editorial,
                }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          )}
        </main>

        {/* Footer rests underneath the ivory sheet for a subtle curtain reveal */}
        <div className="relative z-0 lg:sticky lg:bottom-0">
          <Footer />
        </div>

        <ShopSmartAssistant />
      </div>
    </SmoothScrollProvider>
  );
}

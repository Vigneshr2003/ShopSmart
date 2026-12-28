import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_PHRASES = [
  "New Season Arrivals",
  "Shop Men & Women",
  "Natural Cotton, Linen & Wool",
  "Tailored Everyday Wear",
  "Footwear & Accessories",
  "Worldwide Quality Standards",
] as const;

export function EditorialMarquee() {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || !trackRef.current || !containerRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const loopTween = gsap.to(trackRef.current, {
        xPercent: -50,
        duration: 28,
        ease: "none",
        repeat: -1,
      });

      const velocityProxy = { skew: 0 };
      const skewSetter = gsap.quickSetter(containerRef.current, "skewX", "deg");
      const clampSkew = gsap.utils.clamp(-5, 5);

      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const velocity = self.getVelocity();
          const boost = gsap.utils.clamp(1, 3.8, 1 + Math.abs(velocity) / 900);
          gsap.to(loopTween, {
            timeScale: velocity < 0 ? -boost : boost,
            duration: 0.25,
            overwrite: true,
            onComplete: () => {
              gsap.to(loopTween, {
                timeScale: 1,
                duration: 0.85,
                ease: "power2.out",
              });
            },
          });

          const targetSkew = clampSkew(velocity / -450);
          if (Math.abs(targetSkew) > Math.abs(velocityProxy.skew)) {
            velocityProxy.skew = targetSkew;
            gsap.to(velocityProxy, {
              skew: 0,
              duration: 0.6,
              ease: "power3.out",
              overwrite: true,
              onUpdate: () => skewSetter(velocityProxy.skew),
            });
          }
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const repeated = [...MARQUEE_PHRASES, ...MARQUEE_PHRASES];

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="overflow-hidden border-b border-charcoal-soft bg-charcoal py-3 text-ivory will-change-transform"
    >
      <div
        ref={trackRef}
        className="flex w-max items-center whitespace-nowrap will-change-transform"
      >
        {repeated.map((phrase, idx) => (
          <div key={`${phrase}-${idx}`} className="flex items-center">
            <span className="font-brand text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-ivory/90 sm:text-[0.8rem]">
              {phrase}
            </span>
            <span className="mx-6 inline-block h-[0.65em] w-[0.12em] -skew-x-[18deg] bg-olive sm:mx-8" />
          </div>
        ))}
      </div>
    </div>
  );
}

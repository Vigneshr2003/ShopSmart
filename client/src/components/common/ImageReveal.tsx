import { motion } from "motion/react";
import { MOTION_DURATION, MOTION_EASE, VIEWPORT_CONFIG } from "../../config/motion";

interface ImageRevealProps {
  readonly src: string;
  readonly alt: string;
  readonly aspectClass?: string;
  readonly className?: string;
  readonly imgClassName?: string;
  readonly delay?: number;
  readonly priority?: boolean;
  readonly immediate?: boolean;
  readonly animateIn?: boolean;
}

/**
 * Editorial vertical curtain mask image reveal with reserved aspect ratio
 * to prevent layout shifts and optional eager loading for above-the-fold hero frames.
 */
export function ImageReveal({
  src,
  alt,
  aspectClass = "aspect-[3/4]",
  className = "",
  imgClassName = "",
  delay = 0,
  priority = false,
  immediate = false,
  animateIn = true,
}: ImageRevealProps) {
  const hiddenClip = "inset(100% 0% 0% 0%)";
  const shownClip = "inset(0% 0% 0% 0%)";

  return (
    <div className={`relative overflow-hidden bg-ivory-soft ${aspectClass} ${className}`}>
      <motion.div
        initial={{ clipPath: hiddenClip }}
        animate={immediate ? { clipPath: animateIn ? shownClip : hiddenClip } : undefined}
        whileInView={!immediate ? { clipPath: shownClip } : undefined}
        viewport={!immediate ? VIEWPORT_CONFIG : undefined}
        transition={{
          duration: MOTION_DURATION.imageReveal,
          delay,
          ease: MOTION_EASE.curtain,
        }}
        className="h-full w-full will-change-[clip-path]"
      >
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          className={`h-full w-full object-cover object-center ${imgClassName}`}
        />
      </motion.div>
    </div>
  );
}

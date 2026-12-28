import { motion } from "motion/react";
import { MOTION_EASE, VIEWPORT_CONFIG } from "../../config/motion";

interface AnimatedHeadingProps {
  readonly lines: readonly string[];
  readonly as?: "h1" | "h2" | "h3";
  readonly className?: string;
  readonly delay?: number;
  readonly immediate?: boolean;
  readonly animateIn?: boolean;
}

/**
 * Editorial line-by-line vertically masked text reveal.
 * Supports either mount-triggered choreography (Hero) or scroll-triggered reveals.
 */
export function AnimatedHeading({
  lines,
  as = "h2",
  className = "",
  delay = 0,
  immediate = false,
  animateIn = true,
}: AnimatedHeadingProps) {
  const Tag = as;

  return (
    <Tag className={className}>
      {lines.map((line, index) => (
        <span key={`${line}-${index}`} className="block overflow-hidden pb-[0.06em]">
          {immediate ? (
            <motion.span
              initial={{ y: "106%" }}
              animate={animateIn ? { y: "0%" } : { y: "106%" }}
              transition={{
                duration: 0.72,
                delay: delay + index * 0.08,
                ease: MOTION_EASE.curtain,
              }}
              className="block will-change-transform"
            >
              {line}
            </motion.span>
          ) : (
            <motion.span
              initial={{ y: "106%" }}
              whileInView={{ y: "0%" }}
              viewport={VIEWPORT_CONFIG}
              transition={{
                duration: 0.68,
                delay: delay + index * 0.07,
                ease: MOTION_EASE.curtain,
              }}
              className="block will-change-transform"
            >
              {line}
            </motion.span>
          )}
        </span>
      ))}
    </Tag>
  );
}

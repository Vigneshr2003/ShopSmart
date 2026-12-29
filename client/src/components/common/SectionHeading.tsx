import type { ReactNode } from "react";
import { AnimatedHeading } from "./AnimatedHeading";

interface SectionHeadingProps {
  readonly eyebrow?: string;
  readonly lines: readonly string[];
  readonly description?: string;
  readonly action?: ReactNode;
  readonly tone?: "dark" | "light";
  readonly className?: string;
}

export function SectionHeading({
  eyebrow,
  lines,
  description,
  action,
  tone = "dark",
  className = "",
}: SectionHeadingProps) {
  const textColor = tone === "dark" ? "text-charcoal" : "text-ivory";
  const mutedColor = tone === "dark" ? "text-muted" : "text-ivory/65";
  const eyebrowColor = tone === "dark" ? "text-olive" : "text-olive-light";

  return (
    <div
      className={`flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className={`editorial-label mb-1 text-[0.625rem] ${eyebrowColor}`}>
            {eyebrow}
          </p>
        )}
        <AnimatedHeading
          lines={lines}
          as="h2"
          className={`font-display text-[clamp(1.4rem,2.3vw,1.95rem)] leading-[1.1] font-semibold tracking-[-0.025em] ${textColor}`}
        />
        {description && (
          <p className={`mt-1 max-w-lg text-[0.875rem] leading-[1.45] ${mutedColor}`}>
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

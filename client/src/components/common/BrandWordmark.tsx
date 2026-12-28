interface BrandWordmarkProps {
  readonly tone?: "dark" | "light";
  readonly size?: "sm" | "md" | "lg" | "display";
  readonly className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandWordmarkProps["size"]>, string> = {
  sm: "text-[0.98rem] tracking-[0.03em]",
  md: "text-[1.12rem] sm:text-[1.22rem] tracking-[0.035em]",
  lg: "text-[1.85rem] tracking-[0.025em]",
  // Sized carefully for Syne's wide glyph proportions so every letter stays visible
  // from 320px phones up to 1920px+ desktops without clipping "SMART".
  display:
    "text-[clamp(1.6rem,8.4vw,8.2rem)] leading-[0.98] tracking-[0.01em]",
};

/**
 * Custom ShopSmart editorial wordmark set in Syne with contrasting weights
 * and a signature diagonal olive slash.
 */
export function BrandWordmark({
  tone = "dark",
  size = "md",
  className = "",
}: BrandWordmarkProps) {
  const primaryColor = tone === "dark" ? "text-charcoal" : "text-ivory";
  const smartTracking =
    size === "display" ? "tracking-[0.025em]" : "tracking-[0.06em]";

  return (
    <span
      className={`inline-flex max-w-full items-baseline font-brand uppercase whitespace-nowrap select-none ${primaryColor} ${SIZE_CLASSES[size]} ${className}`}
    >
      <span className="font-extrabold">Shop</span>
      <span
        aria-hidden="true"
        className="mx-[0.12em] inline-block h-[0.72em] w-[0.085em] -skew-x-[18deg] bg-olive align-baseline"
      />
      <span className={`font-semibold ${smartTracking}`}>Smart</span>
    </span>
  );
}

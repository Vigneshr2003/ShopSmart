import { useId } from "react";

interface BrandWordmarkProps {
  readonly tone?: "dark" | "light";
  readonly size?: "sm" | "md" | "lg" | "display";
  readonly showIcon?: boolean;
  readonly className?: string;
}

const TEXT_SIZE_CLASSES: Record<
  NonNullable<BrandWordmarkProps["size"]>,
  string
> = {
  sm: "text-[1.06rem] tracking-[-0.035em]",
  md: "text-[1.24rem] sm:text-[1.32rem] tracking-[-0.04em]",
  lg: "text-[2.1rem] tracking-[-0.04em]",
  display: "text-[clamp(2rem,10.5vw,9.2rem)] leading-[0.95] tracking-[-0.045em]",
};

const ICON_SIZE_CLASSES: Record<
  NonNullable<BrandWordmarkProps["size"]>,
  string
> = {
  sm: "h-[1.35rem] w-[1.35rem]",
  md: "h-[1.6rem] w-[1.6rem] sm:h-[1.72rem] sm:w-[1.72rem]",
  lg: "h-[2.65rem] w-[2.65rem]",
  display: "h-[0.95em] w-[0.95em] shrink-0",
};

/**
 * ShopSmart brand lockup combining the geometric S-shopping-bag icon
 * (#111827 charcoal / #FFFFFF white + #10B981 emerald handle accent)
 * with the bold refined sans-serif "ShopSmart" wordmark.
 */
export function BrandWordmark({
  tone = "dark",
  size = "md",
  showIcon = true,
  className = "",
}: BrandWordmarkProps) {
  const maskId = useId();
  const textColor = tone === "dark" ? "text-[#111827]" : "text-white";
  const bagFill = tone === "dark" ? "#111827" : "#FFFFFF";
  const gapClass = size === "display" ? "gap-[0.18em]" : "gap-2";

  return (
    <span
      className={`inline-flex max-w-full items-center font-sans whitespace-nowrap select-none ${gapClass} ${textColor} ${TEXT_SIZE_CLASSES[size]} ${className}`}
    >
      {showIcon && (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={ICON_SIZE_CLASSES[size]}
        >
          <defs>
            <mask id={maskId}>
              <rect width="64" height="64" fill="#FFFFFF" />
              <path
                d="M42.5 29H26.5C23.19 29 21 31.01 21 33.8C21 36.59 23.19 38.2 26.5 38.2H37.5C40.81 38.2 43 39.96 43 43.1C43 46.24 40.81 48.5 37.5 48.5H21.5"
                stroke="#000000"
                strokeWidth="5.6"
                strokeLinecap="square"
              />
            </mask>
          </defs>
          <path
            d="M22.5 21.5V15.5C22.5 10.25 26.75 6 32 6C37.25 6 41.5 10.25 41.5 15.5V21.5"
            stroke="#10B981"
            strokeWidth="4.4"
            strokeLinecap="round"
          />
          <path
            d="M12.5 21H51.5C52.6 21 53.45 21.96 53.32 23.05L49.95 52.35C49.68 54.72 47.67 56.5 45.28 56.5H18.72C16.33 56.5 14.32 54.72 14.05 52.35L10.68 23.05C10.55 21.96 11.4 21 12.5 21Z"
            fill={bagFill}
            mask={`url(#${maskId})`}
          />
        </svg>
      )}
      <span className="leading-none">
        <span className="font-bold">Shop</span>
        <span className="font-medium">Smart</span>
      </span>
    </span>
  );
}

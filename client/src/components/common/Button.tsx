import { ArrowRight, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import type { FocusEventHandler, PointerEventHandler, ReactNode } from "react";

type ButtonVariant = "primary" | "outline" | "light" | "outlineLight" | "ghost";
type ButtonSize = "md" | "lg";

interface BaseProps {
  readonly children: ReactNode;
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly showArrow?: boolean;
  readonly className?: string;
}

interface LinkButtonProps extends BaseProps {
  readonly to: string;
  readonly onClick?: () => void;
  readonly type?: never;
}

interface ActionButtonProps extends BaseProps {
  readonly to?: never;
  readonly onClick?: () => void;
  readonly type?: "button" | "submit" | "reset";
  readonly disabled?: boolean;
  readonly loading?: boolean;
  readonly onPointerEnter?: PointerEventHandler<HTMLButtonElement>;
  readonly onFocus?: FocusEventHandler<HTMLButtonElement>;
}

export type ButtonProps = LinkButtonProps | ActionButtonProps;

const CONTAINER_VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-charcoal text-ivory border border-charcoal",
  outline: "bg-transparent text-charcoal border border-charcoal/35 hover:border-charcoal",
  light: "bg-ivory text-charcoal border border-ivory",
  outlineLight: "bg-charcoal/20 text-ivory border border-ivory/60 backdrop-blur-[2px] hover:border-ivory",
  ghost: "bg-transparent text-charcoal border-b border-charcoal/35 hover:border-olive hover:text-olive",
};

const WIPE_BG_VARIANT: Record<Exclude<ButtonVariant, "ghost">, string> = {
  primary: "bg-olive",
  outline: "bg-charcoal",
  light: "bg-olive",
  outlineLight: "bg-ivory",
};

const HOVER_TEXT_VARIANT: Record<Exclude<ButtonVariant, "ghost">, string> = {
  primary: "group-hover:text-ivory",
  outline: "group-hover:text-ivory",
  light: "group-hover:text-ivory",
  outlineLight: "group-hover:text-charcoal",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "min-h-[44px] px-5 py-2.5 text-[0.78rem] tracking-[0.08em]",
  lg: "min-h-[48px] px-7 py-3 text-[0.8rem] tracking-[0.09em]",
};

/**
 * Reusable editorial Button / Link CTA featuring:
 * - Bottom-to-top fill wipe transition
 * - Vertically masked label swap
 * - Directional arrow slide
 * - Clear keyboard focus & active pressed feedback
 */
export function Button(props: ButtonProps) {
  const {
    children,
    variant = "primary",
    size = "md",
    showArrow = false,
    className = "",
  } = props;

  if (variant === "ghost") {
    const ghostClasses = `group inline-flex min-h-[36px] cursor-pointer items-center gap-2 pb-1 text-[0.8rem] font-medium uppercase tracking-[0.1em] transition-colors duration-200 ${CONTAINER_VARIANT.ghost} ${className}`;
    const ghostInner = (
      <>
        <span>{children}</span>
        {showArrow && (
          <ArrowRight
            size={15}
            strokeWidth={1.6}
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-1"
          />
        )}
      </>
    );

    if (typeof props.to === "string") {
      return (
        <Link to={props.to} onClick={props.onClick} className={ghostClasses}>
          {ghostInner}
        </Link>
      );
    }
    return (
      <button
        type={props.type ?? "button"}
        onClick={props.onClick}
        onPointerEnter={props.onPointerEnter}
        onFocus={props.onFocus}
        disabled={props.disabled || props.loading}
        aria-busy={props.loading || undefined}
        className={`${ghostClasses} disabled:cursor-not-allowed disabled:opacity-50`}
      >
        {props.loading && (
          <Loader2
            size={14}
            strokeWidth={1.8}
            aria-hidden="true"
            className="animate-spin motion-reduce:animate-none"
          />
        )}
        {ghostInner}
      </button>
    );
  }

  const isLoading = typeof props.to !== "string" && Boolean(props.loading);
  const isDisabled = typeof props.to !== "string" && Boolean(props.disabled || props.loading);

  const classes = `group relative inline-flex cursor-pointer items-center justify-center overflow-hidden font-medium uppercase transition-[border-color,transform] duration-300 active:scale-[0.985] ${SIZE_CLASSES[size]} ${CONTAINER_VARIANT[variant]} ${className}`;

  const inner = (
    <>
      {/* Animated fill wipe layer */}
      {!isDisabled && (
        <span
          aria-hidden="true"
          className={`absolute inset-0 origin-bottom scale-y-0 transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:scale-y-100 motion-reduce:transition-none ${WIPE_BG_VARIANT[variant]}`}
        />
      )}

      {/* Masked text & arrow swap */}
      <span
        className={`relative z-10 inline-flex items-center gap-2.5 transition-colors duration-300 ${
          !isDisabled ? HOVER_TEXT_VARIANT[variant] : ""
        }`}
      >
        {isLoading && (
          <Loader2
            size={15}
            strokeWidth={1.9}
            aria-hidden="true"
            className="shrink-0 animate-spin motion-reduce:animate-none"
          />
        )}
        <span className="relative inline-flex overflow-hidden leading-tight">
          <span
            className={`inline-block transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transform-none ${
              !isDisabled ? "group-hover:-translate-y-full" : ""
            }`}
          >
            {children}
          </span>
          {!isDisabled && (
            <span
              aria-hidden="true"
              className="absolute inset-0 inline-block translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0 motion-reduce:hidden"
            >
              {children}
            </span>
          )}
        </span>

        {showArrow && !isLoading && (
          <ArrowRight
            size={15}
            strokeWidth={1.65}
            aria-hidden="true"
            className={`transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              !isDisabled ? "group-hover:translate-x-1" : ""
            }`}
          />
        )}
      </span>
    </>
  );

  if (typeof props.to === "string") {
    return (
      <Link to={props.to} onClick={props.onClick} className={classes}>
        {inner}
      </Link>
    );
  }

  return (
    <button
      type={props.type ?? "button"}
      onClick={props.onClick}
      onPointerEnter={props.onPointerEnter}
      onFocus={props.onFocus}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={`${classes} disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {inner}
    </button>
  );
}

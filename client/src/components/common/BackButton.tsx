import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface BackButtonProps {
  readonly fallbackTo?: string;
  readonly label?: string;
  readonly className?: string;
}

/**
 * Consistent back navigation button using React Router history when available,
 * with a sensible fallback route for direct page visits or new tabs.
 */
export function BackButton({
  fallbackTo = "/",
  label = "Back",
  className = "",
}: BackButtonProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    const historyState = window.history.state as { idx?: number } | null;
    if (typeof historyState?.idx === "number" && historyState.idx > 0) {
      navigate(-1);
    } else {
      navigate(fallbackTo);
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label={`Go back (${label})`}
      className={`group inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-[0.76rem] font-medium uppercase tracking-[0.12em] text-muted transition-colors duration-200 hover:text-charcoal ${className}`}
    >
      <ArrowLeft
        size={14}
        strokeWidth={1.7}
        aria-hidden="true"
        className="transition-transform duration-200 group-hover:-translate-x-1"
      />
      <span>{label}</span>
    </button>
  );
}

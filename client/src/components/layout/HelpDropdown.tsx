import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { HelpMenuItem } from "../../types/navigation.types";
import { MOTION_EASE } from "../../config/motion";

interface HelpDropdownProps {
  readonly isOpen: boolean;
  readonly items: readonly HelpMenuItem[];
  readonly onClose: () => void;
}

/**
 * Compact editorial dropdown for customer help and support links.
 */
export function HelpDropdown({ isOpen, items, onClose }: HelpDropdownProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="menu"
          aria-label="Help links"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 6 }}
          transition={{ duration: 0.22, ease: MOTION_EASE.editorial }}
          className="absolute top-full left-1/2 z-40 mt-2 w-72 -translate-x-1/2 border border-charcoal-soft border-t-2 border-t-olive bg-charcoal p-2 text-ivory shadow-[0_24px_50px_-20px_rgba(32,34,31,0.48)]"
        >
          {items.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              role="menuitem"
              onClick={onClose}
              className="group flex items-start justify-between gap-3 px-3.5 py-2.5 transition-colors duration-150 hover:bg-charcoal-soft"
            >
              <div>
                <p className="text-[0.88rem] font-medium text-ivory transition-colors group-hover:text-olive-light">
                  {item.label}
                </p>
                <p className="mt-0.5 text-[0.76rem] text-ivory/60">
                  {item.description}
                </p>
              </div>
              <ArrowUpRight
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className="mt-1 shrink-0 text-ivory/45 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-olive-light"
              />
            </Link>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

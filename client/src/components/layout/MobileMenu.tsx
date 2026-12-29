import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronDown, Heart, Package, User, X } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import type { MegaMenuConfig } from "../../types/category.types";
import type { HelpMenuItem } from "../../types/navigation.types";
import { MOTION_EASE } from "../../config/motion";
import { useAuth } from "../../hooks/useAuth";
import { BrandWordmark } from "../common/BrandWordmark";

interface MobileMenuProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly menMenu: MegaMenuConfig;
  readonly womenMenu: MegaMenuConfig;
  readonly helpItems: readonly HelpMenuItem[];
}

type AccordionKey = "men" | "women" | "help" | null;

/**
 * Compact, refined mobile navigation drawer built specifically for
 * 320px–430px viewports with clear typography hierarchy and smooth accordions.
 */
export function MobileMenu({
  isOpen,
  onClose,
  menMenu,
  womenMenu,
  helpItems,
}: MobileMenuProps) {
  const { isAuthenticated, user } = useAuth();
  const [expanded, setExpanded] = useState<AccordionKey>(null);

  const toggleSection = (key: Exclude<AccordionKey, null>) => {
    setExpanded((current) => (current === key ? null : key));
  };

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleLinkClick = () => {
    setExpanded(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          initial={{ x: "-100%" }}
          animate={{ x: "0%" }}
          exit={{ x: "-100%" }}
          transition={{ duration: 0.32, ease: MOTION_EASE.curtain }}
          className="fixed inset-0 z-50 flex flex-col bg-ivory lg:hidden"
        >
          {/* Compact Drawer Header */}
          <div className="flex h-navbar shrink-0 items-center justify-between border-b border-border px-4 sm:px-6">
            <Link to="/" onClick={handleLinkClick} aria-label="ShopSmart Home">
              <BrandWordmark size="sm" />
            </Link>

            <button
              type="button"
              onClick={handleLinkClick}
              aria-label="Close navigation menu"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-charcoal transition-colors hover:text-olive"
            >
              <X size={20} strokeWidth={1.6} />
            </button>
          </div>

          {/* Scrollable Body */}
          <nav
            aria-label="Mobile primary navigation"
            className="flex-1 overflow-y-auto px-4 py-3 sm:px-6"
          >
            <div className="divide-y divide-border/80">
              <NavLink
                to="/"
                end
                onClick={handleLinkClick}
                className={({ isActive }) =>
                  `flex min-h-12 items-center justify-between text-[1.15rem] font-medium ${
                    isActive ? "text-olive" : "text-charcoal"
                  }`
                }
              >
                <span>Home</span>
              </NavLink>

              <MobileDepartmentAccordion
                label="Men"
                isExpanded={expanded === "men"}
                onToggle={() => toggleSection("men")}
                menu={menMenu}
                onLinkClick={handleLinkClick}
              />

              <MobileDepartmentAccordion
                label="Women"
                isExpanded={expanded === "women"}
                onToggle={() => toggleSection("women")}
                menu={womenMenu}
                onLinkClick={handleLinkClick}
              />

              <NavLink
                to="/about"
                onClick={handleLinkClick}
                className={({ isActive }) =>
                  `flex min-h-12 items-center text-[1.15rem] font-medium ${
                    isActive ? "text-olive" : "text-charcoal"
                  }`
                }
              >
                About
              </NavLink>

              {/* Help Accordion */}
              <div>
                <button
                  type="button"
                  aria-expanded={expanded === "help"}
                  onClick={() => toggleSection("help")}
                  className="flex min-h-12 w-full cursor-pointer items-center justify-between text-[1.15rem] font-medium text-charcoal"
                >
                  <span>Help</span>
                  <ChevronDown
                    size={16}
                    strokeWidth={1.6}
                    className={`transition-transform duration-200 ${
                      expanded === "help" ? "rotate-180 text-olive" : "text-muted"
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {expanded === "help" && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: MOTION_EASE.editorial }}
                      className="space-y-0.5 overflow-hidden pb-3 pl-2"
                    >
                      {helpItems.map((item) => (
                        <li key={item.label}>
                          <Link
                            to={item.to}
                            onClick={handleLinkClick}
                            className="flex min-h-10 items-center text-[0.92rem] text-charcoal/85 hover:text-olive"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Account, Orders & Wishlist Quick Actions */}
            <div className="mt-6 space-y-2.5">
              {!isAuthenticated ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={handleLinkClick}
                    className="flex min-h-11 items-center justify-center bg-charcoal px-3 text-[0.78rem] font-medium uppercase tracking-[0.09em] text-ivory transition-colors hover:bg-olive"
                  >
                    Login
                  </Link>
                  <Link
                    to="/login?mode=signup"
                    onClick={handleLinkClick}
                    className="flex min-h-11 items-center justify-center border border-charcoal/30 bg-surface px-3 text-[0.78rem] font-medium uppercase tracking-[0.09em] text-charcoal transition-colors hover:border-olive hover:text-olive"
                  >
                    Sign Up
                  </Link>
                </div>
              ) : (
                <Link
                  to="/account"
                  onClick={handleLinkClick}
                  className="flex min-h-11 items-center justify-center gap-2 border border-border bg-surface px-3 text-[0.84rem] font-medium text-charcoal transition-colors hover:border-olive hover:text-olive"
                >
                  <User size={15} strokeWidth={1.6} aria-hidden="true" />
                  {user?.name ?? "My Account"}
                </Link>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/orders"
                  onClick={handleLinkClick}
                  className="flex min-h-11 items-center justify-center gap-2 border border-border bg-surface px-3 text-[0.84rem] font-medium text-charcoal transition-colors hover:border-olive hover:text-olive"
                >
                  <Package size={15} strokeWidth={1.6} aria-hidden="true" />
                  Orders
                </Link>
                <Link
                  to="/wishlist"
                  onClick={handleLinkClick}
                  className="flex min-h-11 items-center justify-center gap-2 border border-border bg-surface px-3 text-[0.84rem] font-medium text-charcoal transition-colors hover:border-olive hover:text-olive"
                >
                  <Heart size={15} strokeWidth={1.6} aria-hidden="true" />
                  Wishlist
                </Link>
              </div>
            </div>
          </nav>

          {/* Compact Footer Strip */}
          <div className="shrink-0 border-t border-border bg-ivory-soft/70 px-4 py-3.5 sm:px-6">
            <p className="editorial-label text-[0.62rem] text-muted">
              ShopSmart · Men &amp; Women
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface MobileDepartmentAccordionProps {
  readonly label: string;
  readonly isExpanded: boolean;
  readonly onToggle: () => void;
  readonly menu: MegaMenuConfig;
  readonly onLinkClick: () => void;
}

function MobileDepartmentAccordion({
  label,
  isExpanded,
  onToggle,
  menu,
  onLinkClick,
}: MobileDepartmentAccordionProps) {
  return (
    <div>
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={onToggle}
        className="flex min-h-12 w-full cursor-pointer items-center justify-between text-[1.15rem] font-medium text-charcoal"
      >
        <span>{label}</span>
        <ChevronDown
          size={16}
          strokeWidth={1.6}
          className={`transition-transform duration-200 ${
            isExpanded ? "rotate-180 text-olive" : "text-muted"
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.26, ease: MOTION_EASE.editorial }}
            className="overflow-hidden"
          >
            <div className="space-y-4 pb-4 pt-1 pl-2">
              {menu.columns.map((column) => (
                <div key={column.heading}>
                  <p className="editorial-label mb-1.5 text-[0.64rem] text-olive">
                    {column.heading}
                  </p>
                  <ul className="space-y-0.5">
                    {column.links.map((link) => (
                      <li key={link.to}>
                        <Link
                          to={link.to}
                          onClick={onLinkClick}
                          className="flex min-h-9.5 items-center text-[0.92rem] text-charcoal/85 transition-colors hover:text-olive"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <Link
                to={menu.editorial.ctaTo}
                onClick={onLinkClick}
                className="inline-flex min-h-9 items-center gap-1.5 border-b border-charcoal/40 text-[0.82rem] font-medium text-charcoal hover:border-olive hover:text-olive"
              >
                {menu.editorial.ctaLabel}
                <ArrowRight size={13} strokeWidth={1.6} aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

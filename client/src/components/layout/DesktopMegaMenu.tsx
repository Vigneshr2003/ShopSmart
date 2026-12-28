import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { MegaMenuConfig } from "../../types/category.types";
import { MOTION_DURATION, MOTION_EASE } from "../../config/motion";
import { Container } from "../common/Container";

interface DesktopMegaMenuProps {
  readonly menu: MegaMenuConfig | null;
  readonly onClose: () => void;
  readonly onPointerEnter: () => void;
  readonly onPointerLeave: () => void;
}

/**
 * Full-width editorial mega menu with persistent shell and smooth cross-fade
 * when switching between Men and Women without closing/reopening flicker.
 */
export function DesktopMegaMenu({
  menu,
  onClose,
  onPointerEnter,
  onPointerLeave,
}: DesktopMegaMenuProps) {
  return (
    <AnimatePresence>
      {menu && (
        <>
          {/* Subtle dim backdrop below navbar */}
          <motion.div
            key="mega-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: MOTION_EASE.ui }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-x-0 top-(--spacing-navbar) bottom-0 z-20 hidden bg-charcoal/18 backdrop-blur-[1px] lg:block"
          />

          {/* Panel */}
          <motion.div
            key="mega-panel"
            role="region"
            aria-label={`${menu.label} categories menu`}
            onMouseEnter={onPointerEnter}
            onMouseLeave={onPointerLeave}
            initial={{ opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{
              duration: MOTION_DURATION.menu,
              ease: MOTION_EASE.curtain,
            }}
            className="absolute inset-x-0 top-full z-30 hidden border-t-2 border-olive border-b border-charcoal-soft bg-charcoal text-ivory shadow-[0_28px_60px_-24px_rgba(32,34,31,0.45)] lg:block"
          >
            <Container className="py-10 xl:py-12">
              <AnimatePresence mode="wait">
                <motion.div
                  key={menu.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: MOTION_EASE.editorial }}
                  className="grid grid-cols-12 gap-8 xl:gap-12"
                >
                  {/* Three Category Columns */}
                  <div className="col-span-8 grid grid-cols-3 divide-x divide-ivory/12">
                    {menu.columns.map((column, colIdx) => (
                      <div
                        key={column.heading}
                        className={colIdx === 0 ? "pr-8" : colIdx === 1 ? "px-8" : "pl-8"}
                      >
                        <p className="editorial-label mb-5 text-ivory/50">
                          {column.heading}
                        </p>
                        <ul className="space-y-1">
                          {column.links.map((link, linkIdx) => (
                            <motion.li
                              key={link.to}
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 0.24,
                                delay: 0.04 + linkIdx * 0.035,
                                ease: MOTION_EASE.editorial,
                              }}
                            >
                              <Link
                                to={link.to}
                                onClick={onClose}
                                className="group flex items-center justify-between py-2 text-[0.94rem] text-ivory/88 transition-colors duration-200 hover:text-olive-light"
                              >
                                <span className="relative">
                                  {link.label}
                                  <span
                                    aria-hidden="true"
                                    className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-olive-light transition-transform duration-200 group-hover:scale-x-100"
                                  />
                                </span>
                                <ArrowRight
                                  size={14}
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                  className="-translate-x-1 text-olive-light opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                                />
                              </Link>
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {/* Editorial Campaign Column */}
                  <div className="col-span-4">
                    <Link
                      to={menu.editorial.ctaTo}
                      onClick={onClose}
                      className="group block"
                    >
                      <motion.div
                        initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
                        animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                        transition={{
                          duration: 0.45,
                          ease: MOTION_EASE.curtain,
                        }}
                        className="aspect-[16/10] w-full overflow-hidden bg-charcoal-soft"
                      >
                        <img
                          src={menu.editorial.image}
                          alt={menu.editorial.alt}
                          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                      </motion.div>

                      <div className="mt-4 flex items-end justify-between gap-4">
                        <div>
                          <p className="editorial-label text-[0.65rem] text-olive-light">
                            {menu.editorial.eyebrow}
                          </p>
                          <p className="mt-1 font-display text-[1.25rem] font-medium text-ivory">
                            {menu.editorial.title}
                          </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1.5 border-b border-ivory/35 pb-0.5 text-[0.78rem] font-medium text-ivory transition-colors duration-200 group-hover:border-olive-light group-hover:text-olive-light">
                          {menu.editorial.ctaLabel}
                          <ArrowRight
                            size={13}
                            strokeWidth={1.6}
                            className="transition-transform duration-200 group-hover:translate-x-0.5"
                          />
                        </span>
                      </div>
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </Container>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

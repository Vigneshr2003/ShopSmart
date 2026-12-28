import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { FOOTER_GROUPS } from "../../data/navigation";
import { MOTION_EASE, VIEWPORT_CONFIG } from "../../config/motion";
import { BrandWordmark } from "../common/BrandWordmark";
import { Container } from "../common/Container";

export function Footer() {
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  const toggleGroup = (heading: string) => {
    setOpenGroup((current) => (current === heading ? null : heading));
  };

  return (
    <footer className="bg-charcoal text-ivory">
      <Container className="pt-12 pb-8 sm:pt-14 lg:pt-16">
        {/* Desktop & Tablet Multi-Column Footer */}
        <div className="hidden grid-cols-12 gap-8 md:grid">
          <div className="col-span-12 mb-6 lg:col-span-4 lg:mb-0">
            <p className="max-w-xs text-[0.92rem] leading-[1.65] text-ivory/68">
              Modern menswear and womenswear essentials crafted in breathable
              cotton, European flax linen, and brushed wool.
            </p>
            <p className="editorial-label mt-5 text-[0.64rem] text-olive-light">
              Contemporary Fashion · India
            </p>
          </div>

          <div className="col-span-12 grid grid-cols-4 gap-8 lg:col-span-8">
            {FOOTER_GROUPS.map((group, groupIdx) => (
              <motion.div
                key={group.heading}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_CONFIG}
                transition={{
                  duration: 0.48,
                  delay: groupIdx * 0.06,
                  ease: MOTION_EASE.editorial,
                }}
              >
                <h2 className="editorial-label mb-5 text-ivory/45">
                  {group.heading}
                </h2>
                <ul className="space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="group relative inline-block text-[0.9rem] text-ivory/82 transition-colors duration-200 hover:text-ivory"
                      >
                        {link.label}
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-olive-light transition-transform duration-200 group-hover:scale-x-100"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Mobile Accordion Footer */}
        <div className="divide-y divide-ivory/15 md:hidden">
          <div className="pb-8">
            <p className="max-w-sm text-[0.92rem] leading-[1.65] text-ivory/72">
              Modern menswear and womenswear essentials crafted in breathable
              cotton, European flax linen, and brushed wool.
            </p>
          </div>

          {FOOTER_GROUPS.map((group) => {
            const isOpen = openGroup === group.heading;
            return (
              <div key={group.heading}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleGroup(group.heading)}
                  className="flex min-h-[52px] w-full cursor-pointer items-center justify-between text-left"
                >
                  <span className="editorial-label text-ivory/75">
                    {group.heading}
                  </span>
                  <ChevronDown
                    size={16}
                    strokeWidth={1.6}
                    className={`text-ivory/60 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: MOTION_EASE.editorial }}
                      className="space-y-1 overflow-hidden pb-5"
                    >
                      {group.links.map((link) => (
                        <li key={link.label}>
                          <Link
                            to={link.to}
                            className="flex min-h-[38px] items-center text-[0.92rem] text-ivory/82"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Oversized Editorial Brand Signature */}
        <div className="mt-10 border-t border-ivory/12 pt-7 sm:mt-14 sm:pt-9">
          <div className="overflow-hidden py-2">
            <motion.div
              initial={{ y: "45%", opacity: 0.4 }}
              whileInView={{ y: "0%", opacity: 1 }}
              viewport={VIEWPORT_CONFIG}
              transition={{ duration: 0.72, ease: MOTION_EASE.curtain }}
              className="flex w-full justify-center"
            >
              <BrandWordmark tone="light" size="display" />
            </motion.div>
          </div>

          <div className="mt-5 flex flex-col gap-2 text-[0.76rem] text-ivory/50 sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; 2026 ShopSmart. All rights reserved.</p>
            <p>Crafted for everyday wear.</p>
          </div>
        </div>
      </Container>
    </footer>
  );
}

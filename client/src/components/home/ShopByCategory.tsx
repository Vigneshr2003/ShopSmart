import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Glasses, Watch } from "lucide-react";
import { Link } from "react-router-dom";
import { CATEGORIES_BY_DEPARTMENT } from "../../data/categories";
import type { Department } from "../../types/category.types";
import { MOTION_EASE } from "../../config/motion";
import { Container } from "../common/Container";
import { SectionHeading } from "../common/SectionHeading";

const DEPARTMENT_TABS: readonly { id: Department; label: string }[] = [
  { id: "men", label: "Men" },
  { id: "women", label: "Women" },
] as const;

export function ShopByCategory() {
  const [activeDept, setActiveDept] = useState<Department>("men");
  const categories = CATEGORIES_BY_DEPARTMENT[activeDept];

  return (
    <section className="py-8 sm:py-10 lg:py-12">
      <Container>
        <SectionHeading
          lines={["Shop by Category"]}
          description="Explore men's and women's essentials by category."
          className="mb-4 sm:mb-5"
          action={
            <div
              role="tablist"
              aria-label="Filter categories by department"
              className="inline-flex border border-border bg-surface p-1"
            >
              {DEPARTMENT_TABS.map((tab) => {
                const isActive = tab.id === activeDept;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveDept(tab.id)}
                    className={`relative min-h-[38px] cursor-pointer px-5 text-[0.76rem] font-medium uppercase tracking-[0.12em] transition-colors duration-200 ${
                      isActive ? "text-ivory" : "text-charcoal hover:text-olive"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="category-department-tab"
                        transition={{ duration: 0.28, ease: MOTION_EASE.editorial }}
                        className="absolute inset-0 bg-charcoal"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          }
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeDept}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: MOTION_EASE.editorial }}
            className="grid grid-cols-2 gap-x-3.5 gap-y-5 sm:gap-x-5 sm:gap-y-6 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-7"
          >
            {categories.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.34,
                  delay: index * 0.04,
                  ease: MOTION_EASE.editorial,
                }}
              >
                <Link
                  to={category.href}
                  className="group block h-full"
                  aria-label={`Shop ${activeDept === "men" ? "Men's" : "Women's"} ${category.name}`}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-ivory-soft">
                    {category.image ? (
                      <motion.img
                        src={category.image}
                        srcSet={category.srcSet}
                        sizes="(max-width: 640px) 48vw, (max-width: 1024px) 46vw, 31vw"
                        alt={category.alt}
                        loading="lazy"
                        decoding="async"
                        initial={{ clipPath: "inset(12% 0% 0% 0%)" }}
                        animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                        transition={{
                          duration: 0.42,
                          delay: index * 0.035,
                          ease: MOTION_EASE.curtain,
                        }}
                        className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.045] ${
                          category.imgPosition ?? "object-center"
                        }`}
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center border border-border bg-ivory-soft/80 px-4 text-center transition-colors duration-300 group-hover:border-olive/50 group-hover:bg-ivory">
                        {category.placeholderIcon === "watch" ? (
                          <Watch
                            size={32}
                            strokeWidth={1.25}
                            aria-hidden="true"
                            className="text-olive/80 transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <Glasses
                            size={32}
                            strokeWidth={1.25}
                            aria-hidden="true"
                            className="text-olive/80 transition-transform duration-300 group-hover:scale-105"
                          />
                        )}
                        <span className="editorial-label mt-3 text-[0.62rem] text-muted">
                          {category.name}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-2.5 flex items-baseline justify-between gap-2 border-b border-border pb-2 transition-colors duration-200 group-hover:border-olive">
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-[1rem] font-medium text-charcoal transition-colors duration-200 group-hover:text-olive sm:text-[1.15rem]">
                        {category.name}
                      </h3>
                      <p className="truncate text-[0.76rem] text-muted sm:text-[0.8rem]">
                        {category.description}
                      </p>
                    </div>
                    <ArrowUpRight
                      size={15}
                      strokeWidth={1.55}
                      aria-hidden="true"
                      className="shrink-0 text-charcoal/65 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-olive"
                    />
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </Container>
    </section>
  );
}

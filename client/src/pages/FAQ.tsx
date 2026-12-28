import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { FAQ_ITEMS } from "../data/faq";
import { MOTION_EASE } from "../config/motion";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";
import { Button } from "../components/common/Button";

export function FAQ() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <>
      <PageHero
        eyebrow="Help Centre"
        title="FAQ"
        description="Shipping, returns, garment care, and policy notices for the current ShopSmart storefront preview."
        meta={`${FAQ_ITEMS.length} Topics`}
      />

      <section className="py-14 sm:py-20">
        <Container>
          <div className="mx-auto max-w-3xl divide-y divide-border border-t border-b border-border">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} id={item.id} className="scroll-mt-24">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="group flex w-full cursor-pointer items-start justify-between gap-6 py-5 text-left"
                  >
                    <div>
                      <span className="editorial-label text-[0.64rem] text-olive">
                        {item.category}
                      </span>
                      <span className="mt-1.5 block font-display text-[1.45rem] font-medium text-charcoal transition-colors group-hover:text-olive sm:text-[1.65rem]">
                        {item.question}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="mt-6 shrink-0 text-charcoal/70 group-hover:text-olive"
                    >
                      {isOpen ? (
                        <Minus size={18} strokeWidth={1.6} />
                      ) : (
                        <Plus size={18} strokeWidth={1.6} />
                      )}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: MOTION_EASE.editorial }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 text-[0.95rem] leading-[1.75] text-muted">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="mx-auto mt-12 flex max-w-3xl flex-wrap items-center justify-between gap-4">
            <p className="text-[0.92rem] text-muted">
              Need more information?
            </p>
            <Button to="/contact" variant="ghost" showArrow>
              Contact our studio
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}

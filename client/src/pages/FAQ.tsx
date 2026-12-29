import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { useLocation } from "react-router-dom";
import { FAQ_ITEMS } from "../data/faq";
import { MOTION_EASE } from "../config/motion";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";
import { Button } from "../components/common/Button";

function resolveHashId(hash: string): string | null {
  const clean = hash.replace(/^#/, "").trim();
  if (!clean) return null;
  return FAQ_ITEMS.some((item) => item.id === clean) ? clean : null;
}

export function FAQ() {
  const { hash } = useLocation();
  const matchedHashId = resolveHashId(hash);
  const [openId, setOpenId] = useState<string | null>(
    matchedHashId ?? FAQ_ITEMS[0]?.id ?? null,
  );
  const [prevHash, setPrevHash] = useState(hash);

  // Sync open accordion item immediately whenever navigating to a different /faq#hash.
  if (hash !== prevHash) {
    setPrevHash(hash);
    if (matchedHashId) {
      setOpenId(matchedHashId);
    }
  }

  useEffect(() => {
    if (!matchedHashId) return;
    const el = document.getElementById(matchedHashId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [matchedHashId]);

  return (
    <>
      <PageHero
        eyebrow="Help Centre"
        title="FAQ"
        description="Shipping charges, order cancellations, payments, fit guidance, and store policies."
        meta={`${FAQ_ITEMS.length} Topics`}
      />

      <section className="py-12 sm:py-16 lg:rounded-b-[32px]">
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
                      <span className="mt-1.5 block font-display text-[1.35rem] font-medium text-charcoal transition-colors group-hover:text-olive sm:text-[1.55rem]">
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
                        <p className="pb-6 text-[0.94rem] leading-[1.7] text-muted">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-between gap-4">
            <p className="text-[0.9rem] text-muted">Need more information?</p>
            <Button to="/contact" variant="ghost" showArrow>
              Contact our studio
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}

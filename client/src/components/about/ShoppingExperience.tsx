import { motion } from "motion/react";
import { Compass, FileText, MessageCircle, Sparkles } from "lucide-react";
import { MOTION_EASE, VIEWPORT_CONFIG } from "../../config/motion";
import { Container } from "../common/Container";

const EXPERIENCE_ITEMS = [
  {
    icon: Compass,
    title: "Easy product discovery",
    description:
      "Clear navigation across Men, Women, and curated categories helps you find pieces quickly.",
  },
  {
    icon: FileText,
    title: "Clearly presented product information",
    description:
      "Straightforward pricing, fabric notes, available colours, and sizing on every item.",
  },
  {
    icon: Sparkles,
    title: "Convenient shopping interactions",
    description:
      "Responsive layouts, smooth browsing across devices, and quick access to item details.",
  },
  {
    icon: MessageCircle,
    title: "Responsive customer support",
    description:
      "Direct access to help topics and studio contact whenever you have a question.",
  },
] as const;

export function ShoppingExperience() {
  return (
    <section
      aria-label="The ShopSmart experience"
      className="border-t border-border bg-surface py-10 sm:py-14 lg:py-16"
    >
      <Container>
        <div className="mb-7 flex flex-col gap-2 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="editorial-label mb-1.5 text-[0.625rem] text-olive">Experience</p>
            <h2 className="font-display text-[clamp(1.55rem,2.6vw,2.2rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-charcoal">
              The ShopSmart experience.
            </h2>
          </div>
          <p className="max-w-sm text-[0.9rem] leading-[1.55] text-muted">
            Built to keep online fashion discovery calm, clear, and enjoyable.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {EXPERIENCE_ITEMS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_CONFIG}
                transition={{
                  duration: 0.42,
                  delay: index * 0.06,
                  ease: MOTION_EASE.editorial,
                }}
              >
                <motion.span
                  aria-hidden="true"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={VIEWPORT_CONFIG}
                  transition={{
                    duration: 0.55,
                    delay: index * 0.06,
                    ease: MOTION_EASE.curtain,
                  }}
                  className="mb-5 block h-px w-full origin-left bg-charcoal/20"
                />
                <Icon
                  size={20}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="text-olive"
                />
                <h3 className="mt-4 font-display text-[1.2rem] font-semibold text-charcoal">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[0.88rem] leading-[1.6] text-muted">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import heroMen1200 from "../../assets/images/optimized/hero-men-1200.webp";
import heroMen1920 from "../../assets/images/optimized/hero-men-1920.webp";
import heroWomen1200 from "../../assets/images/optimized/hero-women-1200.webp";
import heroWomen1920 from "../../assets/images/optimized/hero-women-1920.webp";
import { MOTION_EASE, VIEWPORT_CONFIG } from "../../config/motion";
import { AnimatedHeading } from "../common/AnimatedHeading";
import { Container } from "../common/Container";

const COLLECTION_LINKS = [
  {
    id: "men",
    eyebrow: "Men",
    title: "Explore Men",
    description: "Overshirts, cotton poplin, pleated trousers & footwear.",
    to: "/men",
    image: heroMen1920,
    srcSet: `${heroMen1200} 1200w, ${heroMen1920} 1344w`,
    alt: "Male model in a muted olive wool overshirt and charcoal pleated trousers",
    position: "object-[72%_22%]",
  },
  {
    id: "women",
    eyebrow: "Women",
    title: "Explore Women",
    description: "Tailored trench coats, linen dresses, knitwear & leather bags.",
    to: "/women",
    image: heroWomen1920,
    srcSet: `${heroWomen1200} 1200w, ${heroWomen1920} 1344w`,
    alt: "Female model in a warm ivory tailored trench coat carrying an olive leather bag",
    position: "object-[74%_20%]",
  },
] as const;

export function ExploreCollections() {
  return (
    <section
      aria-label="Explore our collections"
      className="border-t border-border bg-ivory py-10 sm:py-12 lg:rounded-b-[32px] lg:py-16"
    >
      <Container>
        <div className="mb-6">
          <p className="editorial-label mb-1.5 text-[0.625rem] text-olive">Start Exploring</p>
          <AnimatedHeading
            as="h2"
            lines={["Find what feels like you."]}
            className="font-display text-[clamp(1.65rem,3vw,2.45rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-charcoal"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-7">
          {COLLECTION_LINKS.map((card, index) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_CONFIG}
              transition={{
                duration: 0.5,
                delay: index * 0.08,
                ease: MOTION_EASE.editorial,
              }}
            >
              <Link
                to={card.to}
                className="group block overflow-hidden bg-surface"
                aria-label={card.title}
              >
                <div className="relative aspect-[16/9] max-h-[320px] w-full overflow-hidden bg-ivory-soft">
                  <img
                    src={card.image}
                    srcSet={card.srcSet}
                    sizes="(max-width: 768px) 100vw, 48vw"
                    alt={card.alt}
                    loading="lazy"
                    decoding="async"
                    className={`h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05] ${card.position}`}
                  />
                </div>

                <div className="flex flex-col items-start justify-between gap-4 border-t border-border p-5 sm:flex-row sm:items-end sm:p-7">
                  <div>
                    <p className="editorial-label text-[0.64rem] text-olive">
                      {card.eyebrow}
                    </p>
                    <h3 className="mt-1 font-display text-[1.6rem] font-semibold text-charcoal transition-colors duration-200 group-hover:text-olive sm:text-[1.85rem]">
                      {card.title}
                    </h3>
                    <p className="mt-1 max-w-xs text-[0.86rem] leading-[1.55] text-muted">
                      {card.description}
                    </p>
                  </div>

                  {/* Premium animated button cue styled to match Button.tsx */}
                  <span className="relative inline-flex min-h-[44px] shrink-0 items-center gap-2 overflow-hidden border border-charcoal bg-charcoal px-5 py-2.5 text-[0.76rem] font-medium uppercase tracking-[0.09em] text-ivory">
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 origin-bottom scale-y-0 bg-olive transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:scale-y-100 motion-reduce:transition-none"
                    />
                    <span className="relative z-10 inline-flex items-center gap-2">
                      Shop Now
                      <ArrowRight
                        size={14}
                        strokeWidth={1.7}
                        aria-hidden="true"
                        className="transition-transform duration-250 group-hover:translate-x-1"
                      />
                    </span>
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}

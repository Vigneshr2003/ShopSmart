import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import shopTheLook480 from "../../assets/images/optimized/shop-the-look-480.webp";
import shopTheLook768 from "../../assets/images/optimized/shop-the-look-768.webp";
import shopTheLook1200 from "../../assets/images/optimized/shop-the-look-1200.webp";
import { LOOK_ITEMS, PRODUCTS, formatINR } from "../../data/products";
import { MOTION_EASE, VIEWPORT_CONFIG } from "../../config/motion";
import { Container } from "../common/Container";
import { AnimatedHeading } from "../common/AnimatedHeading";

export function ShopTheLook() {
  const coordinatedPieces = LOOK_ITEMS.map((entry) => {
    const product = PRODUCTS.find((item) => item.slug === entry.productSlug);
    return product ? { ...entry, product } : null;
  }).filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  return (
    <section className="bg-charcoal py-10 text-ivory sm:py-14 md:py-16 lg:py-20">
      <Container>
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Full-Look Photograph */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
              whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
              viewport={VIEWPORT_CONFIG}
              transition={{ duration: 0.72, ease: MOTION_EASE.curtain }}
              className="aspect-[3/4] overflow-hidden bg-charcoal-soft"
            >
              <img
                src={shopTheLook1200}
                srcSet={`${shopTheLook480} 480w, ${shopTheLook768} 768w, ${shopTheLook1200} 864w`}
                sizes="(max-width: 1024px) 100vw, 48vw"
                alt="Shop the Look editorial outfit featuring an ivory poplin shirt, draped olive knit, charcoal wide-leg trousers, loafers, sunglasses, and leather tote"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-top"
              />
            </motion.div>
          </div>

          {/* Coordinated Outfit Items */}
          <div className="lg:col-span-6">
            <p className="editorial-label mb-3 text-olive-light">
              Shop the Look · 01
            </p>
            <AnimatedHeading
              as="h2"
              lines={["A complete", "uniform."]}
              className="font-display text-[clamp(2.1rem,4.5vw,3.65rem)] leading-[0.96] font-medium text-ivory"
            />
            <p className="mt-4 max-w-md text-[0.95rem] leading-[1.65] text-ivory/72">
              Crisp ivory poplin paired with tailored charcoal wool and grounded
              olive accessories—styled to move seamlessly through the day.
            </p>

            <ul className="mt-7 divide-y divide-ivory/15 border-t border-b border-ivory/15">
              {coordinatedPieces.map(({ product, role }, index) => (
                <motion.li
                  key={product.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_CONFIG}
                  transition={{
                    duration: 0.4,
                    delay: index * 0.055,
                    ease: MOTION_EASE.editorial,
                  }}
                >
                  <Link
                    to={`/products/${product.slug}`}
                    className="group flex items-center gap-4 py-3.5 sm:gap-5"
                  >
                    <div className="h-20 w-16 shrink-0 overflow-hidden bg-charcoal-soft">
                      <img
                        src={product.image}
                        alt={product.alt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.06]"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="editorial-label text-[0.62rem] text-olive-light">
                        {role}
                      </p>
                      <h3 className="mt-0.5 truncate font-display text-[1.15rem] font-medium text-ivory transition-colors group-hover:text-olive-light sm:text-[1.28rem]">
                        {product.name}
                      </h3>
                      <p className="mt-0.5 text-[0.84rem] text-ivory/65 tabular-nums">
                        {formatINR(product.priceINR)}
                      </p>
                    </div>

                    <ArrowRight
                      size={17}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className="shrink-0 text-ivory/50 transition-all duration-200 group-hover:translate-x-1 group-hover:text-ivory"
                    />
                  </Link>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}

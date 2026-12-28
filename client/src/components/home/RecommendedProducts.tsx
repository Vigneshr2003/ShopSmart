import { motion } from "motion/react";
import { RECOMMENDED_PRODUCTS } from "../../data/products";
import { MOTION_EASE, VIEWPORT_CONFIG } from "../../config/motion";
import { Button } from "../common/Button";
import { Container } from "../common/Container";
import { ProductCard } from "../common/ProductCard";
import { SectionHeading } from "../common/SectionHeading";

export function RecommendedProducts() {
  return (
    <section className="border-t border-border bg-surface py-8 sm:py-10 lg:py-12">
      <Container>
        <SectionHeading
          lines={["Best Sellers"]}
          description="Popular styles loved across men's and women's wardrobes."
          action={
            <Button to="/search" variant="ghost" showArrow>
              Shop all
            </Button>
          }
          className="mb-4 sm:mb-5"
        />

        <div className="grid grid-cols-2 gap-x-3.5 gap-y-7 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-8">
          {RECOMMENDED_PRODUCTS.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_CONFIG}
              transition={{
                duration: 0.4,
                delay: (index % 4) * 0.045,
                ease: MOTION_EASE.editorial,
              }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}

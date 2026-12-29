import { motion } from "motion/react";
import { RefreshCw } from "lucide-react";
import { MOTION_EASE, VIEWPORT_CONFIG } from "../../config/motion";
import { useProducts } from "../../hooks/useProducts";
import { Button } from "../common/Button";
import { Container } from "../common/Container";
import { ProductCard } from "../common/ProductCard";
import { SectionHeading } from "../common/SectionHeading";
import { ProductGridSkeleton } from "../common/Skeleton";

export function RecommendedProducts() {
  const { products, isLoading, error, refetch } = useProducts({
    featured: true,
    sort: "rating",
    limit: 8,
  });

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

        {isLoading ? (
          <ProductGridSkeleton
            count={4}
            className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-7"
          />
        ) : error ? (
          <div className="flex flex-col items-start justify-between gap-4 border border-border bg-ivory p-6 sm:flex-row sm:items-center">
            <p className="text-[0.9rem] text-muted">{error}</p>
            <button
              type="button"
              onClick={refetch}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 bg-charcoal px-4 text-[0.75rem] font-medium uppercase tracking-[0.09em] text-ivory hover:bg-olive"
            >
              <RefreshCw size={14} />
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-7">
            {products.map((product, index) => (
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
        )}
      </Container>
    </section>
  );
}

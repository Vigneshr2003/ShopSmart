import { RefreshCw } from "lucide-react";
import { useProducts } from "../../hooks/useProducts";
import { Container } from "../common/Container";
import { ProductCarousel } from "../common/ProductCarousel";
import { ProductGridSkeleton } from "../common/Skeleton";

export function NewArrivals() {
  const { products, isLoading, error, refetch } = useProducts({
    newArrival: true,
    sort: "newest",
    limit: 8,
  });

  return (
    <section className="border-t border-border bg-surface py-8 sm:py-10 lg:py-12">
      <Container>
        {isLoading ? (
          <div>
            <h2 className="mb-4 font-display text-[clamp(1.4rem,2.3vw,1.95rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-charcoal">
              New Arrivals
            </h2>
            <ProductGridSkeleton
              count={5}
              className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5"
            />
          </div>
        ) : error ? (
          <div className="flex flex-col items-start justify-between gap-4 border border-border bg-ivory p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-[1.5rem] font-semibold text-charcoal">
                New Arrivals
              </h2>
              <p className="mt-1 text-[0.88rem] text-muted">{error}</p>
            </div>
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
          <ProductCarousel
            products={products}
            ariaLabel="New arrivals product carousel"
            heading="New Arrivals"
            description="Just added shirts, knitwear, tailoring, and leather footwear."
            viewAllTo="/search?sort=new"
          />
        )}
      </Container>
    </section>
  );
}

import { NEW_ARRIVALS } from "../../data/products";
import { Container } from "../common/Container";
import { ProductCarousel } from "../common/ProductCarousel";

export function NewArrivals() {
  return (
    <section className="border-t border-border bg-surface py-8 sm:py-10 lg:py-12">
      <Container>
        <ProductCarousel
          products={NEW_ARRIVALS}
          ariaLabel="New arrivals product carousel"
          heading="New Arrivals"
          description="Just added shirts, knitwear, tailoring, and leather footwear."
          viewAllTo="/search?sort=new"
        />
      </Container>
    </section>
  );
}

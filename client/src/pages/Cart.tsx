import { ShoppingBag } from "lucide-react";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";

export function Cart() {
  return (
    <>
      <PageHero
        eyebrow="Bag"
        title="Shopping Bag"
        description="Shopping bag state, checkout flow, and payment integration will be implemented in a later phase."
        meta="Placeholder Route"
      />
      <section className="py-20">
        <Container className="text-center">
          <ShoppingBag
            size={30}
            strokeWidth={1.3}
            aria-hidden="true"
            className="mx-auto text-olive"
          />
          <h2 className="mt-4 font-display text-[1.75rem] font-medium text-charcoal">
            Your bag is empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-[0.95rem] text-muted">
            Continue exploring our editorial storefront preview while cart
            functionality is under development.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button to="/women" variant="primary" showArrow>
              Shop Women
            </Button>
            <Button to="/men" variant="outline" showArrow>
              Shop Men
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}

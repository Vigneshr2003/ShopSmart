import { Package } from "lucide-react";
import { BackButton } from "../components/common/BackButton";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";

export function Orders() {
  return (
    <>
      <PageHero
        eyebrow="My Account"
        title="Orders"
        description="Track active deliveries and review past purchases placed with your ShopSmart account."
        meta="0 Orders"
        backButton={<BackButton fallbackTo="/account" />}
      />

      <section className="py-16 sm:py-20 lg:rounded-b-[32px]">
        <Container className="text-center">
          <Package
            size={30}
            strokeWidth={1.35}
            aria-hidden="true"
            className="mx-auto text-olive"
          />
          <h2 className="mt-4 font-display text-[1.7rem] font-semibold text-charcoal">
            No orders placed yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-[0.94rem] text-muted">
            Once you complete an order, tracking updates and receipts will
            appear here automatically.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button to="/men" variant="primary" showArrow>
              Shop Men
            </Button>
            <Button to="/women" variant="outline" showArrow>
              Shop Women
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}

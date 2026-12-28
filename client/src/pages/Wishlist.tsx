import { Heart } from "lucide-react";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";

export function Wishlist() {
  return (
    <>
      <PageHero
        eyebrow="Saved"
        title="Wishlist"
        description="Save your favourite silhouettes for later. Persistent wishlist storage will connect once authentication is added."
        meta="Placeholder Route"
      />
      <section className="py-20">
        <Container className="text-center">
          <Heart
            size={30}
            strokeWidth={1.3}
            aria-hidden="true"
            className="mx-auto text-olive"
          />
          <h2 className="mt-4 font-display text-[1.75rem] font-medium text-charcoal">
            Your saved list is currently empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-[0.95rem] text-muted">
            Wishlist toggles on product cards are interactive UI demonstrations
            in this phase.
          </p>
          <div className="mt-8">
            <Button to="/search" variant="primary" showArrow>
              Explore Catalogue
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}

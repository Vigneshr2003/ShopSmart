import { User } from "lucide-react";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";

export function Account() {
  return (
    <>
      <PageHero
        eyebrow="Profile"
        title="My Account"
        description="Sign-in, saved addresses, and order tracking will be connected when backend authentication is introduced."
        meta="Placeholder Route"
      />
      <section className="py-20">
        <Container className="text-center">
          <User
            size={30}
            strokeWidth={1.3}
            aria-hidden="true"
            className="mx-auto text-olive"
          />
          <h2 className="mt-4 font-display text-[1.75rem] font-medium text-charcoal">
            Account access coming soon
          </h2>
          <p className="mx-auto mt-2 max-w-md text-[0.95rem] text-muted">
            No authentication logic is enabled in this storefront phase.
          </p>
          <div className="mt-8">
            <Button to="/" variant="primary" showArrow>
              Back to Homepage
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}

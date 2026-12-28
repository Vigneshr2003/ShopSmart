import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";

export function NotFound() {
  return (
    <section className="flex min-h-[calc(100svh-var(--spacing-navbar)-14rem)] items-center py-20">
      <Container className="text-center">
        <p className="editorial-label text-olive">Page Not Found</p>
        <p className="mt-3 font-display text-[clamp(4.5rem,14vw,9rem)] leading-none font-semibold tracking-[-0.05em] text-charcoal">
          404
        </p>
        <p className="mx-auto mt-4 max-w-md text-[0.98rem] leading-[1.7] text-muted">
          The page you requested does not exist or may have moved in this
          edition of ShopSmart.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to="/" variant="primary" showArrow>
            Return Home
          </Button>
          <Button to="/men" variant="outline">
            Explore Men
          </Button>
        </div>
      </Container>
    </section>
  );
}

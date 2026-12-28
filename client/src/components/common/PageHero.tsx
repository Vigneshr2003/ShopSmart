import { Container } from "./Container";
import { AnimatedHeading } from "./AnimatedHeading";

interface PageHeroProps {
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  readonly meta?: string;
}

export function PageHero({ eyebrow, title, description, meta }: PageHeroProps) {
  return (
    <section className="border-b border-border bg-ivory pt-12 pb-12 sm:pt-16 sm:pb-16 lg:pt-20 lg:pb-20">
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="editorial-label mb-4 text-olive">{eyebrow}</p>
            <AnimatedHeading
              lines={[title]}
              as="h1"
              immediate
              className="font-display text-[clamp(2.6rem,6vw,5.25rem)] leading-[0.95] font-medium text-charcoal"
            />
            <p className="mt-5 max-w-xl text-[0.98rem] leading-[1.7] text-muted sm:text-[1.05rem]">
              {description}
            </p>
          </div>

          {meta && (
            <p className="editorial-label text-muted lg:pb-2">{meta}</p>
          )}
        </div>
      </Container>
    </section>
  );
}

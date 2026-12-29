import type { ReactNode } from "react";
import { Container } from "./Container";
import { AnimatedHeading } from "./AnimatedHeading";

interface PageHeroProps {
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  readonly meta?: string;
  readonly backButton?: ReactNode;
}

/**
 * Refined, compact interior page header with optional BackButton slot.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  meta,
  backButton,
}: PageHeroProps) {
  return (
    <section className="border-b border-border bg-ivory pt-5 pb-5 sm:pt-7 sm:pb-6 lg:pt-8 lg:pb-7">
      <Container>
        {backButton && <div className="mb-3">{backButton}</div>}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="editorial-label mb-1.5 text-[0.625rem] text-olive">
              {eyebrow}
            </p>
            <AnimatedHeading
              lines={[title]}
              as="h1"
              immediate
              className="font-display text-[clamp(1.65rem,2.8vw,2.35rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-charcoal"
            />
            <p className="mt-1.5 max-w-xl text-[0.88rem] leading-[1.55] text-muted sm:text-[0.92rem]">
              {description}
            </p>
          </div>

          {meta && (
            <p className="editorial-label shrink-0 text-[0.625rem] text-muted sm:pb-1">
              {meta}
            </p>
          )}
        </div>
      </Container>
    </section>
  );
}

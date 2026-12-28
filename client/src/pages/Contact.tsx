import { useState } from "react";
import type { FormEvent } from "react";
import { Container } from "../components/common/Container";
import { PageHero } from "../components/common/PageHero";
import { Button } from "../components/common/Button";

export function Contact() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <>
      <PageHero
        eyebrow="Support"
        title="Contact Us"
        description="Have questions about sizing, materials, or our storefront preview? Send a note using the interface shell below."
        meta="UI Preview Only"
      />

      <section className="py-14 sm:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <aside className="space-y-8 lg:col-span-4">
              <div className="border-t border-border pt-5">
                <p className="editorial-label text-olive">Email</p>
                <p className="mt-2 text-[0.98rem] text-charcoal">
                  hello@shopsmart.example
                </p>
              </div>
              <div className="border-t border-border pt-5">
                <p className="editorial-label text-olive">Hours</p>
                <p className="mt-2 text-[0.95rem] text-muted">
                  Monday – Saturday · 10:00 – 19:00 IST
                </p>
              </div>
            </aside>

            <form
              onSubmit={handleSubmit}
              className="space-y-6 border border-border bg-surface p-6 sm:p-10 lg:col-span-8"
            >
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="name"
                    className="editorial-label mb-2 block text-[0.65rem] text-muted"
                  >
                    Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    placeholder="Your name"
                    className="w-full border-b border-border bg-transparent py-2.5 text-[0.95rem] text-charcoal focus:border-olive focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="email"
                    className="editorial-label mb-2 block text-[0.65rem] text-muted"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    className="w-full border-b border-border bg-transparent py-2.5 text-[0.95rem] text-charcoal focus:border-olive focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="editorial-label mb-2 block text-[0.65rem] text-muted"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  rows={4}
                  required
                  placeholder="How can we help?"
                  className="w-full resize-none border-b border-border bg-transparent py-2.5 text-[0.95rem] text-charcoal focus:border-olive focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <Button type="submit" variant="primary" size="lg">
                  Send Preview Message
                </Button>
                <p className="text-[0.8rem] text-muted">
                  Backend form delivery is not connected in this phase.
                </p>
              </div>

              {submitted && (
                <p
                  role="status"
                  className="border-l-2 border-olive bg-ivory px-4 py-3 text-[0.86rem] text-charcoal"
                >
                  Thank you — this form is currently a frontend UI demonstration.
                </p>
              )}
            </form>
          </div>
        </Container>
      </section>
    </>
  );
}

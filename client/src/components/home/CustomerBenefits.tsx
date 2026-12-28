import { motion } from "motion/react";
import { Headphones, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { MOTION_EASE, VIEWPORT_CONFIG } from "../../config/motion";
import { Container } from "../common/Container";

const BENEFITS = [
  {
    icon: Truck,
    title: "Fast Shipping",
    description: "Reliable nationwide delivery details and tracking support.",
    to: "/faq#shipping",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    description: "Simple exchanges and hassle-free returns policy.",
    to: "/faq#returns",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payments",
    description: "Safe, encrypted checkout for every order.",
    to: "/faq",
  },
  {
    icon: Headphones,
    title: "Customer Care",
    description: "Dedicated help with sizing, styling, and orders.",
    to: "/contact",
  },
] as const;

export function CustomerBenefits() {
  return (
    <section className="border-t border-border bg-ivory py-8 sm:py-10 lg:rounded-b-[32px] lg:py-12">
      <Container>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
          {BENEFITS.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_CONFIG}
                transition={{
                  duration: 0.36,
                  delay: index * 0.045,
                  ease: MOTION_EASE.editorial,
                }}
              >
                <Link
                  to={benefit.to}
                  className="group block border-t border-charcoal/15 pt-3.5 transition-colors duration-200 hover:border-olive"
                >
                  <Icon
                    size={19}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="text-olive transition-transform duration-200 group-hover:-translate-y-0.5"
                  />
                  <h3 className="mt-2.5 font-display text-[1.08rem] font-semibold text-charcoal transition-colors group-hover:text-olive">
                    {benefit.title}
                  </h3>
                  <p className="mt-1 text-[0.84rem] leading-[1.5] text-muted">
                    {benefit.description}
                  </p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

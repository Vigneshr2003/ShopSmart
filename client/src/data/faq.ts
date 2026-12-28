import type { FaqEntry } from "../types/navigation.types";

export const FAQ_ITEMS: readonly FaqEntry[] = [
  {
    id: "shipping",
    category: "Shipping & Delivery",
    question: "How will shipping and dispatch work?",
    answer:
      "Shipping zones, carrier options, and delivery timelines will be published once checkout and backend fulfillment go live in an upcoming phase.",
  },
  {
    id: "returns",
    category: "Returns & Refunds",
    question: "What is the planned returns and exchange process?",
    answer:
      "Detailed return eligibility, exchange instructions, and refund timelines will accompany the live storefront release. Currently this application is a frontend design preview.",
  },
  {
    id: "sizing",
    category: "Fit & Care",
    question: "How are ShopSmart garments proportioned?",
    answer:
      "Silhouettes across Men's and Women's collections favor clean, relaxed drapery in natural fibers—cotton poplin, heavyweight organic jersey, linen, and virgin wool.",
  },
  {
    id: "orders",
    category: "Orders",
    question: "Can I place orders or save items to a bag right now?",
    answer:
      "Not yet. Wishlist icons, search, and product detail views are interactive frontend previews using local sample data. Authentication, cart state, and payments will be added in later phases.",
  },
  {
    id: "privacy",
    category: "Company Policies",
    question: "Privacy Policy (Preview Notice)",
    answer:
      "ShopSmart's storefront preview stores only a temporary sessionStorage flag to ensure the opening brand introduction plays once per browser session. No personal data is transmitted.",
  },
  {
    id: "terms",
    category: "Company Policies",
    question: "Terms & Conditions (Preview Notice)",
    answer:
      "All sample products, INR prices, and editorial copy in this phase are for interface demonstration only and do not represent binding offers.",
  },
] as const;

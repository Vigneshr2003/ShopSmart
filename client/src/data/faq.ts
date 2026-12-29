import type { FaqEntry } from "../types/navigation.types";

export const FAQ_ITEMS: readonly FaqEntry[] = [
  {
    id: "shipping",
    category: "Shipping & Delivery",
    question: "How much does shipping cost?",
    answer:
      "Orders below ₹999 carry a flat ₹49 delivery fee. Orders of ₹999 or above (after product discounts) qualify for free delivery automatically at checkout.",
  },
  {
    id: "returns",
    category: "Returns & Refunds",
    question: "Can I cancel an order after placing it?",
    answer:
      "Unpaid or Cash on Delivery orders in Placed or Confirmed status can be cancelled directly from your Order Details page, restoring item stock immediately. Paid online orders require support assistance for refund processing.",
  },
  {
    id: "sizing",
    category: "Fit & Care",
    question: "How are ShopSmart garments proportioned?",
    answer:
      "Silhouettes across Men's and Women's collections favor clean, relaxed drapery in natural fibers—cotton poplin, heavyweight organic jersey, linen, and virgin wool. Select your preferred colour on a product page to see available sizes and live stock.",
  },
  {
    id: "orders",
    category: "Orders & Payments",
    question: "Which payment methods are supported?",
    answer:
      "ShopSmart supports Cash on Delivery (COD) and Razorpay Online Payments (currently running in Test Mode for safe demonstration). Prices, discounts, and stock availability are verified on the server before every order.",
  },
  {
    id: "privacy",
    category: "Company Policies",
    question: "Privacy Policy",
    answer:
      "We store only the information needed to operate your account, saved delivery addresses, wishlist, shopping bag, and orders. Passwords and verification codes are hashed securely, and authentication uses HttpOnly session cookies.",
  },
  {
    id: "terms",
    category: "Company Policies",
    question: "Terms & Conditions",
    answer:
      "Inventory is reserved atomically during checkout and revalidated prior to confirmation. Online payments are currently configured in Razorpay Test Mode — no real funds are charged.",
  },
] as const;

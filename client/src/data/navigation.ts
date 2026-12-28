import heroMen1200 from "../assets/images/optimized/hero-men-1200.webp";
import heroWomen1200 from "../assets/images/optimized/hero-women-1200.webp";
import type { Department, MegaMenuConfig } from "../types/category.types";
import type { FooterGroup, HelpMenuItem } from "../types/navigation.types";

export const MEGA_MENUS: Record<Department, MegaMenuConfig> = {
  men: {
    id: "men",
    label: "Men",
    columns: [
      {
        heading: "Clothing",
        links: [
          { label: "All Clothing", to: "/men/clothing" },
          { label: "Shirts", to: "/men/clothing/shirts" },
          { label: "T-shirts", to: "/men/clothing/t-shirts" },
          { label: "Trousers & Pants", to: "/men/clothing/trousers" },
          { label: "Jeans", to: "/men/clothing/jeans" },
        ],
      },
      {
        heading: "Footwear",
        links: [
          { label: "All Footwear", to: "/men/footwear" },
          { label: "Shoes", to: "/men/footwear/shoes" },
        ],
      },
      {
        heading: "Accessories",
        links: [
          { label: "Watches", to: "/men/accessories/watches" },
          { label: "Sunglasses", to: "/men/accessories/sunglasses" },
        ],
      },
    ],
    editorial: {
      eyebrow: "Campaign · 01",
      title: "Men's Essentials",
      ctaLabel: "Explore Men",
      ctaTo: "/men",
      image: heroMen1200,
      alt: "ShopSmart Men's editorial campaign in olive overshirt and charcoal pleated trousers",
    },
  },
  women: {
    id: "women",
    label: "Women",
    columns: [
      {
        heading: "Clothing",
        links: [
          { label: "All Clothing", to: "/women/clothing" },
          { label: "Dresses", to: "/women/clothing/dresses" },
          { label: "Tops", to: "/women/clothing/tops" },
          { label: "Shirts", to: "/women/clothing/shirts" },
        ],
      },
      {
        heading: "Footwear",
        links: [
          { label: "All Footwear", to: "/women/footwear" },
          { label: "Shoes", to: "/women/footwear/shoes" },
        ],
      },
      {
        heading: "Accessories",
        links: [
          { label: "Bags", to: "/women/accessories/bags" },
          { label: "Sunglasses", to: "/women/accessories/sunglasses" },
        ],
      },
    ],
    editorial: {
      eyebrow: "Campaign · 02",
      title: "Women's Essentials",
      ctaLabel: "Explore Women",
      ctaTo: "/women",
      image: heroWomen1200,
      alt: "ShopSmart Women's editorial campaign in warm ivory trench and olive leather bag",
    },
  },
};

export const HELP_MENU_ITEMS: readonly HelpMenuItem[] = [
  {
    label: "Contact Us",
    description: "Studio details and general inquiries",
    to: "/contact",
  },
  {
    label: "Frequently Asked Questions",
    description: "Sizing, care, and storefront overview",
    to: "/faq",
  },
  {
    label: "Shipping & Delivery",
    description: "Planned dispatch and delivery info",
    to: "/faq#shipping",
  },
  {
    label: "Returns & Refunds",
    description: "Exchange and return guidance",
    to: "/faq#returns",
  },
  {
    label: "Track Order",
    description: "Check status and delivery updates",
    to: "/account",
  },
] as const;

export const FOOTER_GROUPS: readonly FooterGroup[] = [
  {
    heading: "Shop",
    links: [
      { label: "Men", to: "/men" },
      { label: "Women", to: "/women" },
      { label: "New Arrivals", to: "/search?sort=new" },
      { label: "Collections", to: "/search" },
    ],
  },
  {
    heading: "Help",
    links: [
      { label: "Contact", to: "/contact" },
      { label: "FAQ", to: "/faq" },
      { label: "Shipping", to: "/faq#shipping" },
      { label: "Returns", to: "/faq#returns" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About ShopSmart", to: "/about" },
      { label: "Privacy Policy", to: "/faq#privacy" },
      { label: "Terms & Conditions", to: "/faq#terms" },
    ],
  },
  {
    heading: "Account",
    links: [
      { label: "My Account", to: "/account" },
      { label: "Wishlist", to: "/wishlist" },
      { label: "Orders", to: "/account" },
    ],
  },
] as const;

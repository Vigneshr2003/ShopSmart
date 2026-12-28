import menOvershirt480 from "../assets/images/optimized/men-overshirt-480.webp";
import menShirts480 from "../assets/images/optimized/men-shirts-480.webp";
import menTshirts480 from "../assets/images/optimized/men-tshirts-480.webp";
import collectionMen480 from "../assets/images/optimized/collection-men-480.webp";
import collectionMen768 from "../assets/images/optimized/collection-men-768.webp";
import collectionWomen480 from "../assets/images/optimized/collection-women-480.webp";
import collectionWomen768 from "../assets/images/optimized/collection-women-768.webp";
import catTrousers480 from "../assets/images/optimized/cat-trousers-480.webp";
import catTrousers768 from "../assets/images/optimized/cat-trousers-768.webp";
import catShoes480 from "../assets/images/optimized/cat-shoes-480.webp";
import catShoes768 from "../assets/images/optimized/cat-shoes-768.webp";
import womenShirts480 from "../assets/images/optimized/women-shirts-480.webp";
import womenShirts768 from "../assets/images/optimized/women-shirts-768.webp";
import womenTshirts480 from "../assets/images/optimized/women-tshirts-480.webp";
import womenTshirts768 from "../assets/images/optimized/women-tshirts-768.webp";
import womenDresses480 from "../assets/images/optimized/women-dresses-480.webp";
import womenDresses768 from "../assets/images/optimized/women-dresses-768.webp";
import womenTops480 from "../assets/images/optimized/women-tops-480.webp";
import womenTops768 from "../assets/images/optimized/women-tops-768.webp";
import womenBags480 from "../assets/images/optimized/women-bags-480.webp";
import womenSunglasses480 from "../assets/images/optimized/women-sunglasses-480.webp";
import prodIvoryTrench480 from "../assets/images/optimized/prod-ivory-trench-480.webp";
import type { LookItem, Product } from "../types/product.types";

/**
 * Local typed storefront mock catalogue using optimized responsive WebP imagery.
 * Structured to mirror future REST API responses from the Express server.
 */
export const PRODUCTS: readonly Product[] = [
  {
    id: "ss-001",
    slug: "olive-wool-overshirt",
    name: "Brushed Wool Overshirt",
    subtitle: "Men · Outerwear",
    department: "men",
    category: "shirts",
    priceINR: 8990,
    image: menOvershirt480,
    hoverImage: menTshirts480,
    alt: "Muted olive brushed wool overshirt layered over an ivory tee",
    imgPosition: "object-top",
    colors: [
      { name: "Olive", hex: "#49604A" },
      { name: "Charcoal", hex: "#20221F" },
    ],
    isNewArrival: true,
    isRecommended: true,
    description:
      "Cut with a relaxed drop shoulder from soft brushed wool blend. Designed to bridge crisp shirting and lightweight outerwear across transitional weather.",
    composition: "70% Recycled Wool, 30% Polyamide",
    sizes: ["S", "M", "L", "XL"],
  },
  {
    id: "ss-002",
    slug: "ivory-poplin-relaxed-shirt",
    name: "Relaxed Poplin Shirt",
    subtitle: "Women · Shirts",
    department: "women",
    category: "shirts",
    priceINR: 4290,
    image: womenShirts768,
    srcSet: `${womenShirts480} 480w, ${womenShirts768} 768w`,
    hoverImage: prodIvoryTrench480,
    alt: "Women's warm ivory relaxed cotton poplin button-down shirt",
    imgPosition: "object-top",
    colors: [
      { name: "Ivory", hex: "#F4F1EA" },
      { name: "Olive", hex: "#49604A" },
    ],
    isNewArrival: true,
    isRecommended: true,
    description:
      "Woven from crisp organic cotton poplin with mother-of-pearl buttons and a gently curved hem tailored for tucked or loose wear.",
    composition: "100% Organic Cotton",
    sizes: ["XS", "S", "M", "L"],
  },
  {
    id: "ss-003",
    slug: "olive-linen-column-dress",
    name: "Linen Column Dress",
    subtitle: "Women · Dresses",
    department: "women",
    category: "dresses",
    priceINR: 7490,
    image: womenDresses768,
    srcSet: `${womenDresses480} 480w, ${womenDresses768} 768w`,
    hoverImage: collectionWomen480,
    alt: "Women's sleeveless muted olive linen midi column dress",
    imgPosition: "object-top",
    colors: [
      { name: "Olive", hex: "#49604A" },
      { name: "Ivory", hex: "#F4F1EA" },
    ],
    isNewArrival: true,
    isRecommended: true,
    description:
      "A clean sleeveless silhouette crafted from breathable heavyweight linen with a subtle darted waist that falls effortlessly past the calf.",
    composition: "100% European Flax Linen",
    sizes: ["XS", "S", "M", "L"],
  },
  {
    id: "ss-004",
    slug: "charcoal-heavyweight-tee",
    name: "Heavyweight Boxy Tee",
    subtitle: "Women · Tops",
    department: "women",
    category: "tops",
    priceINR: 2290,
    image: womenTshirts768,
    srcSet: `${womenTshirts480} 480w, ${womenTshirts768} 768w`,
    hoverImage: womenShirts480,
    alt: "Heavyweight matte charcoal organic cotton boxy crewneck T-shirt",
    imgPosition: "object-top",
    colors: [
      { name: "Charcoal", hex: "#20221F" },
      { name: "Ivory", hex: "#F4F1EA" },
      { name: "Olive", hex: "#49604A" },
    ],
    isNewArrival: true,
    isRecommended: true,
    description:
      "Knitted in dense 280 GSM organic cotton jersey for a structured drape that holds its neckline and boxy proportion wash after wash.",
    composition: "100% Organic Cotton, 280 GSM",
    sizes: ["XS", "S", "M", "L"],
  },
  {
    id: "ss-005",
    slug: "pleated-wool-trousers",
    name: "Double-Pleat Wool Trousers",
    subtitle: "Men · Trousers",
    department: "men",
    category: "trousers",
    priceINR: 6890,
    image: catTrousers768,
    srcSet: `${catTrousers480} 480w, ${catTrousers768} 768w`,
    hoverImage: menShirts480,
    alt: "Men's relaxed wide-leg double-pleated charcoal wool trousers",
    imgPosition: "object-center",
    colors: [
      { name: "Charcoal", hex: "#20221F" },
      { name: "Stone", hex: "#73756F" },
    ],
    isNewArrival: true,
    isRecommended: true,
    description:
      "Tailored with crisp double front pleats and a wide straight leg from breathable tropical wool that moves comfortably from desk to evening.",
    composition: "98% Virgin Wool, 2% Elastane",
    sizes: ["28", "30", "32", "34", "36"],
  },
  {
    id: "ss-006",
    slug: "ivory-ribbed-knit-top",
    name: "Fine-Ribbed Mock-Neck Top",
    subtitle: "Women · Tops",
    department: "women",
    category: "tops",
    priceINR: 3990,
    image: womenTops768,
    srcSet: `${womenTops480} 480w, ${womenTops768} 768w`,
    hoverImage: womenDresses480,
    alt: "Women's warm ivory fine-ribbed mock-neck knit top",
    imgPosition: "object-top",
    colors: [
      { name: "Ivory", hex: "#F4F1EA" },
      { name: "Charcoal", hex: "#20221F" },
    ],
    isNewArrival: true,
    isRecommended: true,
    description:
      "A refined layering staple spun from ultra-soft fine-gauge merino wool with a clean sculptural mock neckline.",
    composition: "100% Extra-Fine Merino Wool",
    sizes: ["XS", "S", "M", "L"],
  },
  {
    id: "ss-007",
    slug: "matte-leather-penny-loafer",
    name: "Matte Penny Loafer",
    subtitle: "Unisex · Footwear",
    department: "unisex",
    category: "shoes",
    priceINR: 11490,
    image: catShoes768,
    srcSet: `${catShoes480} 480w, ${catShoes768} 768w`,
    alt: "Handmade matte charcoal-black leather penny loafers",
    imgPosition: "object-center",
    colors: [{ name: "Charcoal Black", hex: "#20221F" }],
    isNewArrival: true,
    isRecommended: true,
    description:
      "Bench-crafted from supple matte calf leather with a Blake-stitched leather sole and minimal hand-stitched apron seam.",
    composition: "100% Calfskin Upper & Lining",
    sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
  },
  {
    id: "ss-008",
    slug: "olive-structured-top-handle-bag",
    name: "Structured Top-Handle Bag",
    subtitle: "Women · Accessories",
    department: "women",
    category: "bags",
    priceINR: 12990,
    image: womenBags480,
    hoverImage: prodIvoryTrench480,
    alt: "Minimal structured muted olive leather top-handle bag",
    imgPosition: "object-center",
    colors: [
      { name: "Olive", hex: "#49604A" },
      { name: "Charcoal", hex: "#20221F" },
    ],
    isNewArrival: true,
    isRecommended: false,
    description:
      "Architectural day bag in smooth matte olive leather with concealed magnetic closure and clean tonal edge paint.",
    composition: "100% Full-Grain Leather",
    sizes: ["One Size"],
  },
  {
    id: "ss-009",
    slug: "charcoal-wool-overcoat",
    name: "Unstructured Wool Overcoat",
    subtitle: "Men · Outerwear",
    department: "men",
    category: "shirts",
    priceINR: 15990,
    image: collectionMen768,
    srcSet: `${collectionMen480} 480w, ${collectionMen768} 768w`,
    hoverImage: menShirts480,
    alt: "Long unstructured deep charcoal wool overcoat worn over an ivory shirt",
    imgPosition: "object-top",
    colors: [{ name: "Charcoal", hex: "#20221F" }],
    isNewArrival: false,
    isRecommended: true,
    description:
      "An elongated tailored overcoat cut with clean notch lapels and unlined interior seams for effortless layering.",
    composition: "85% Virgin Wool, 15% Cashmere",
    sizes: ["S", "M", "L", "XL"],
  },
  {
    id: "ss-010",
    slug: "sculptural-acetate-sunglasses",
    name: "Rectangular Acetate Sunglasses",
    subtitle: "Women · Accessories",
    department: "women",
    category: "sunglasses",
    priceINR: 5490,
    image: womenSunglasses480,
    alt: "Sculptural dark charcoal rectangular acetate sunglasses",
    imgPosition: "object-top",
    colors: [
      { name: "Charcoal", hex: "#20221F" },
      { name: "Dark Olive", hex: "#374A38" },
    ],
    isNewArrival: false,
    isRecommended: false,
    description:
      "Hand-finished rectangular frames milled from plant-based cellulose acetate with UV-protective tinted lenses.",
    composition: "Bio-Acetate Frame · CR-39 Lenses",
    sizes: ["One Size"],
  },
  {
    id: "ss-011",
    slug: "tailored-ivory-trench",
    name: "Tailored Storm-Flap Trench",
    subtitle: "Women · Outerwear",
    department: "women",
    category: "dresses",
    priceINR: 13490,
    image: prodIvoryTrench480,
    hoverImage: collectionWomen768,
    alt: "Flowing warm ivory tailored trench coat layered over charcoal knitwear",
    imgPosition: "object-top",
    colors: [{ name: "Ivory", hex: "#F4F1EA" }],
    isNewArrival: false,
    isRecommended: false,
    description:
      "Double-breasted cotton gabardine trench featuring classic storm flap detailing, horn-effect buttons, and a generous fluid drape.",
    composition: "100% Cotton Gabardine",
    sizes: ["XS", "S", "M", "L"],
  },
] as const;

export const NEW_ARRIVALS: readonly Product[] = PRODUCTS.filter(
  (item) => item.isNewArrival,
);

export const RECOMMENDED_PRODUCTS: readonly Product[] = PRODUCTS.filter(
  (item) => item.isRecommended,
);

export const LOOK_ITEMS: readonly LookItem[] = [
  { productSlug: "ivory-poplin-relaxed-shirt", role: "Shirt" },
  { productSlug: "pleated-wool-trousers", role: "Trousers" },
  { productSlug: "matte-leather-penny-loafer", role: "Footwear" },
  { productSlug: "sculptural-acetate-sunglasses", role: "Eyewear" },
] as const;

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug);
}

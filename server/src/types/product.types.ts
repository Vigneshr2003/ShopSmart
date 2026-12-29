export const PRODUCT_GENDERS = ["men", "women", "unisex"] as const;
export type ProductGender = (typeof PRODUCT_GENDERS)[number];

export const PRODUCT_CATEGORIES = [
  "clothing",
  "footwear",
  "accessories",
] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const PRODUCT_SUBCATEGORIES = [
  "shirts",
  "t-shirts",
  "trousers",
  "jeans",
  "shoes",
  "watches",
  "sunglasses",
  "dresses",
  "tops",
  "bags",
] as const;
export type ProductSubcategory = (typeof PRODUCT_SUBCATEGORIES)[number];

export const CATEGORY_SUBCATEGORIES: Record<
  ProductCategory,
  readonly ProductSubcategory[]
> = {
  clothing: ["shirts", "t-shirts", "trousers", "jeans", "dresses", "tops"],
  footwear: ["shoes"],
  accessories: ["watches", "sunglasses", "bags"],
};

export interface ProductSource {
  type: string;
  productId?: number;
  url?: string;
  originalCategory?: string;
  imageType?: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  color: string | null;
  size: string | null;
  stock: number;
}

export interface ProductDTO {
  id: string;
  sku: string;
  slug: string;
  title: string;
  description: string;
  brand: string;
  gender: ProductGender;
  category: ProductCategory;
  subcategory: ProductSubcategory;
  price: number;
  salePrice: number;
  currency: "INR";
  discountPercentage: number;
  stock: number;
  sizes: string[];
  colors: string[];
  variants: ProductVariant[];
  thumbnail: string;
  images: string[];
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isTrending: boolean;
  isNewArrival: boolean;
  isActive: boolean;
  isDemo: boolean;
  source?: ProductSource;
  createdAt: string;
  updatedAt: string;
}

/**
 * Computes the rounded INR sale price from the integer list price and discount %.
 * Always compute from `price` (never from a previously discounted value).
 */
export function computeSalePrice(
  listPrice: number,
  discountPercentage: number,
): number {
  const safeDiscount = Math.min(100, Math.max(0, discountPercentage));
  return Math.round(listPrice * (1 - safeDiscount / 100));
}

export function isValidCategorySubcategory(
  category: ProductCategory,
  subcategory: ProductSubcategory,
): boolean {
  return CATEGORY_SUBCATEGORIES[category].includes(subcategory);
}

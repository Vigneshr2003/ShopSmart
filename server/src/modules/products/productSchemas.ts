import { z } from "zod";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_GENDERS,
  PRODUCT_SUBCATEGORIES,
  isValidCategorySubcategory,
} from "../../types/product.types.js";

const validImageUrl = z
  .string()
  .trim()
  .min(1)
  .refine(
    (value) =>
      value.startsWith("/uploads/shopsmart-seed/") ||
      value.startsWith("https://"),
    "Image URL must be a relative /uploads/shopsmart-seed/ path or HTTPS URL.",
  );

export const seedProductSchema = z
  .object({
    sku: z.string().trim().min(1),
    slug: z.string().trim().min(1).toLowerCase(),
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    brand: z.string().trim().min(1),
    gender: z.enum(PRODUCT_GENDERS),
    category: z.enum(PRODUCT_CATEGORIES),
    subcategory: z.enum(PRODUCT_SUBCATEGORIES),
    price: z.number().int().min(0),
    currency: z.literal("INR").default("INR"),
    discountPercentage: z.number().min(0).max(100).default(0),
    stock: z.number().int().min(0),
    sizes: z.array(z.string().trim().min(1)).default([]),
    colors: z.array(z.string().trim().min(1)).default([]),
    variants: z
      .array(
        z.object({
          id: z.string().trim().min(1),
          sku: z.string().trim().min(1),
          color: z.string().trim().min(1).nullable().default(null),
          size: z.string().trim().min(1).nullable().default(null),
          stock: z.number().int().min(0),
        }),
      )
      .optional(),
    thumbnail: validImageUrl,
    images: z.array(validImageUrl).min(1),
    rating: z.number().min(0).max(5).default(0),
    reviewCount: z.number().int().min(0).default(0),
    isFeatured: z.boolean().default(false),
    isTrending: z.boolean().default(false),
    isNewArrival: z.boolean().default(false),
    isActive: z.boolean().default(true),
    isDemo: z.boolean().default(true),
    source: z
      .object({
        type: z.string().trim().min(1),
        productId: z.number().int().optional(),
        url: z.string().url().optional(),
        originalCategory: z.string().trim().optional(),
        imageType: z.string().trim().optional(),
      })
      .optional(),
  })
  .refine(
    (data) => isValidCategorySubcategory(data.category, data.subcategory),
    {
      message: "Invalid category/subcategory combination.",
      path: ["subcategory"],
    },
  );

export const SORT_OPTIONS = [
  "newest",
  "price_asc",
  "price_desc",
  "rating",
] as const;
export type ProductSortOption = (typeof SORT_OPTIONS)[number];

const optionalBooleanString = z
  .enum(["true", "false"])
  .optional()
  .transform((val) => (val === undefined ? undefined : val === "true"));

export const productQuerySchema = z.object({
  gender: z.enum(["men", "women"]).optional(),
  category: z.enum(PRODUCT_CATEGORIES).optional(),
  subcategory: z.enum(PRODUCT_SUBCATEGORIES).optional(),
  search: z.string().trim().max(100).optional(),
  sort: z.enum(SORT_OPTIONS).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(12),
  featured: optionalBooleanString,
  trending: optionalBooleanString,
  newArrival: optionalBooleanString,
});

export type ProductQueryParams = z.infer<typeof productQuerySchema>;

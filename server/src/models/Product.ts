import mongoose, { Schema } from "mongoose";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_GENDERS,
  PRODUCT_SUBCATEGORIES,
  computeSalePrice,
} from "../types/product.types.js";
import type {
  ProductCategory,
  ProductDTO,
  ProductGender,
  ProductSource,
  ProductSubcategory,
  ProductVariant,
} from "../types/product.types.js";

export interface IProduct {
  sku: string;
  slug: string;
  title: string;
  description: string;
  brand: string;
  gender: ProductGender;
  category: ProductCategory;
  subcategory: ProductSubcategory;
  price: number;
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
  createdAt: Date;
  updatedAt: Date;
}

const sourceSchema = new Schema<ProductSource>(
  {
    type: { type: String, required: true, trim: true },
    productId: { type: Number },
    url: { type: String, trim: true },
    originalCategory: { type: String, trim: true },
    imageType: { type: String, trim: true },
  },
  { _id: false },
);

const variantSchema = new Schema<ProductVariant>(
  {
    id: { type: String, required: true, trim: true },
    sku: { type: String, required: true, trim: true },
    color: { type: String, default: null, trim: true },
    size: { type: String, default: null, trim: true },
    stock: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Variant stock must be a non-negative integer.",
      },
    },
  },
  { _id: false },
);

const productSchema = new Schema<IProduct>(
  {
    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    gender: {
      type: String,
      enum: PRODUCT_GENDERS,
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: PRODUCT_CATEGORIES,
      required: true,
      index: true,
    },
    subcategory: {
      type: String,
      enum: PRODUCT_SUBCATEGORIES,
      required: true,
      index: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Price must be an integer INR amount.",
      },
    },
    currency: {
      type: String,
      enum: ["INR"],
      default: "INR",
      required: true,
    },
    discountPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Stock must be a non-negative integer.",
      },
    },
    sizes: { type: [String], default: [] },
    colors: { type: [String], default: [] },
    variants: { type: [variantSchema], default: [] },
    thumbnail: { type: String, required: true, trim: true },
    images: { type: [String], default: [] },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false, index: true },
    isTrending: { type: Boolean, default: false, index: true },
    isNewArrival: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
    isDemo: { type: Boolean, default: false },
    source: { type: sourceSchema },
  },
  {
    timestamps: true,
  },
);

// Compound indexes for common storefront catalog queries & sorting.
productSchema.index({ isActive: 1, gender: 1, category: 1, subcategory: 1 });
productSchema.index({ isActive: 1, price: 1 });
productSchema.index({ isActive: 1, rating: -1 });
productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ "variants.id": 1 });
productSchema.index({ "variants.sku": 1 });

function uniqueNonNull(values: (string | null | undefined)[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const val of values) {
    if (val && val.trim() && !seen.has(val)) {
      seen.add(val);
      result.push(val);
    }
  }
  return result;
}

export function toProductDTO(
  doc: IProduct & { _id: mongoose.Types.ObjectId },
): ProductDTO {
  const rawVariants = Array.isArray(doc.variants) ? doc.variants : [];
  const hasVariants = rawVariants.length > 0;

  const variants: ProductVariant[] = rawVariants.map((variant) => ({
    id: variant.id,
    sku: variant.sku,
    color: variant.color ?? null,
    size: variant.size ?? null,
    stock: variant.stock,
  }));

  const derivedStock = hasVariants
    ? variants.reduce((sum, variant) => sum + variant.stock, 0)
    : doc.stock;

  const derivedColors = hasVariants
    ? uniqueNonNull(variants.map((variant) => variant.color))
    : doc.colors;

  const derivedSizes = hasVariants
    ? uniqueNonNull(variants.map((variant) => variant.size))
    : doc.sizes;

  return {
    id: doc._id.toString(),
    sku: doc.sku,
    slug: doc.slug,
    title: doc.title,
    description: doc.description,
    brand: doc.brand,
    gender: doc.gender,
    category: doc.category,
    subcategory: doc.subcategory,
    price: doc.price,
    salePrice: computeSalePrice(doc.price, doc.discountPercentage),
    currency: doc.currency,
    discountPercentage: doc.discountPercentage,
    stock: derivedStock,
    sizes: derivedSizes,
    colors: derivedColors,
    variants,
    thumbnail: doc.thumbnail,
    images: doc.images,
    rating: doc.rating,
    reviewCount: doc.reviewCount,
    isFeatured: doc.isFeatured,
    isTrending: doc.isTrending,
    isNewArrival: doc.isNewArrival,
    isActive: doc.isActive,
    isDemo: doc.isDemo,
    source: doc.source,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export const ProductModel = mongoose.model<IProduct>("Product", productSchema);

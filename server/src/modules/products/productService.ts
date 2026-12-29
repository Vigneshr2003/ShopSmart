import mongoose from "mongoose";
import type { SortOrder } from "mongoose";
import { ProductModel, toProductDTO } from "../../models/Product.js";
import type { ProductDTO } from "../../types/product.types.js";
import type {
  ProductQueryParams,
  ProductSortOption,
} from "./productSchemas.js";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const SORT_MAP: Record<ProductSortOption, Record<string, SortOrder>> = {
  newest: { createdAt: -1, sku: 1 },
  price_asc: { price: 1, sku: 1 },
  price_desc: { price: -1, sku: 1 },
  rating: { rating: -1, sku: 1 },
};

export interface PaginatedProductsResponse {
  products: ProductDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function queryProducts(
  params: ProductQueryParams,
): Promise<PaginatedProductsResponse> {
  const filter: Record<string, unknown> = {
    isActive: true,
  };

  // Men and Women listings automatically include unisex products (e.g. sunglasses).
  if (params.gender) {
    filter.gender = { $in: [params.gender, "unisex"] };
  }

  if (params.category) {
    filter.category = params.category;
  }

  if (params.subcategory) {
    filter.subcategory = params.subcategory;
  }

  if (params.featured !== undefined) {
    filter.isFeatured = params.featured;
  }

  if (params.trending !== undefined) {
    filter.isTrending = params.trending;
  }

  if (params.newArrival !== undefined) {
    filter.isNewArrival = params.newArrival;
  }

  if (params.search && params.search.length > 0) {
    const safePattern = new RegExp(escapeRegex(params.search), "i");
    filter.$or = [
      { title: safePattern },
      { brand: safePattern },
      { description: safePattern },
      { category: safePattern },
      { subcategory: safePattern },
    ];
  }

  const sort = SORT_MAP[params.sort];
  const skip = (params.page - 1) * params.limit;

  const [docs, total] = await Promise.all([
    ProductModel.find(filter).sort(sort).skip(skip).limit(params.limit).lean(),
    ProductModel.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / params.limit));

  return {
    products: docs.map(toProductDTO),
    total,
    page: params.page,
    limit: params.limit,
    totalPages,
  };
}

export async function findProductByIdentifier(
  identifier: string,
): Promise<ProductDTO | null> {
  const trimmed = identifier.trim();
  if (!trimmed) {
    return null;
  }

  const orConditions: Record<string, unknown>[] = [
    { slug: trimmed.toLowerCase() },
    { sku: trimmed },
  ];

  if (mongoose.isValidObjectId(trimmed)) {
    orConditions.push({ _id: new mongoose.Types.ObjectId(trimmed) });
  }

  const doc = await ProductModel.findOne({
    isActive: true,
    $or: orConditions,
  }).lean();

  return doc ? toProductDTO(doc) : null;
}

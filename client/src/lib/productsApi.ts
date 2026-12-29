import { api } from "./api";
import type {
  PaginatedProductsResponse,
  Product,
  ProductQueryParams,
} from "../types/product.types";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  return inrFormatter.format(amount);
}

export async function fetchProducts(
  params: ProductQueryParams = {},
  signal?: AbortSignal,
): Promise<PaginatedProductsResponse> {
  const query: Record<string, string | number | boolean> = {};

  if (params.gender) query.gender = params.gender;
  if (params.category) query.category = params.category;
  if (params.subcategory) query.subcategory = params.subcategory;
  if (params.search?.trim()) query.search = params.search.trim();
  if (params.sort) query.sort = params.sort;
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;
  if (params.featured !== undefined) query.featured = params.featured;
  if (params.trending !== undefined) query.trending = params.trending;
  if (params.newArrival !== undefined) query.newArrival = params.newArrival;

  const { data } = await api.get<PaginatedProductsResponse>("/products", {
    params: query,
    signal,
  });
  return data;
}

export async function fetchProductByIdentifier(
  identifier: string,
  signal?: AbortSignal,
): Promise<Product> {
  const { data } = await api.get<{ product: Product }>(
    `/products/${encodeURIComponent(identifier)}`,
    { signal },
  );
  return data.product;
}

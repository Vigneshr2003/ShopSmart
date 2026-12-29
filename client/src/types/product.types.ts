export type ProductGender = "men" | "women" | "unisex";

export type ProductCategory = "clothing" | "footwear" | "accessories";

export type ProductSubcategory =
  | "shirts"
  | "t-shirts"
  | "trousers"
  | "jeans"
  | "shoes"
  | "watches"
  | "sunglasses"
  | "dresses"
  | "tops"
  | "bags";

export type ProductSortOption =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "rating";

export interface ProductSource {
  readonly type: string;
  readonly productId?: number;
  readonly url?: string;
  readonly originalCategory?: string;
  readonly imageType?: string;
}

export interface ProductVariant {
  readonly id: string;
  readonly sku: string;
  readonly color: string | null;
  readonly size: string | null;
  readonly stock: number;
}

export interface Product {
  readonly id: string;
  readonly sku: string;
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly brand: string;
  readonly gender: ProductGender;
  readonly category: ProductCategory;
  readonly subcategory: ProductSubcategory;
  readonly price: number;
  readonly salePrice: number;
  readonly currency: "INR";
  readonly discountPercentage: number;
  readonly stock: number;
  readonly sizes: readonly string[];
  readonly colors: readonly string[];
  readonly variants: readonly ProductVariant[];
  readonly thumbnail: string;
  readonly images: readonly string[];
  readonly rating: number;
  readonly reviewCount: number;
  readonly isFeatured: boolean;
  readonly isTrending: boolean;
  readonly isNewArrival: boolean;
  readonly isActive: boolean;
  readonly isDemo: boolean;
  readonly source?: ProductSource;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ProductQueryParams {
  readonly gender?: "men" | "women";
  readonly category?: ProductCategory;
  readonly subcategory?: ProductSubcategory;
  readonly search?: string;
  readonly sort?: ProductSortOption;
  readonly page?: number;
  readonly limit?: number;
  readonly featured?: boolean;
  readonly trending?: boolean;
  readonly newArrival?: boolean;
}

export interface PaginatedProductsResponse {
  readonly products: Product[];
  readonly total: number;
  readonly page: number;
  readonly limit: number;
  readonly totalPages: number;
}

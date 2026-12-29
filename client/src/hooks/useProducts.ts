import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { extractApiError } from "../lib/api";
import { fetchProducts } from "../lib/productsApi";
import type {
  PaginatedProductsResponse,
  Product,
  ProductQueryParams,
} from "../types/product.types";

interface UseProductsResult {
  readonly products: Product[];
  readonly total: number;
  readonly page: number;
  readonly limit: number;
  readonly totalPages: number;
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly refetch: () => void;
}

/**
 * Fetches paginated products from the Express + MongoDB API.
 * Automatically cancels stale requests via AbortController when params change.
 */
export function useProducts(params: ProductQueryParams): UseProductsResult {
  const {
    gender,
    category,
    subcategory,
    search,
    sort,
    page = 1,
    limit = 12,
    featured,
    trending,
    newArrival,
  } = params;

  const [refreshTick, setRefreshTick] = useState(0);
  const [data, setData] = useState<PaginatedProductsResponse>({
    products: [],
    total: 0,
    page,
    limit,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(() => {
    setRefreshTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const result = await fetchProducts(
          {
            gender,
            category,
            subcategory,
            search,
            sort,
            page,
            limit,
            featured,
            trending,
            newArrival,
          },
          controller.signal,
        );
        if (active) {
          setData(result);
        }
      } catch (err) {
        if (axios.isCancel(err) || controller.signal.aborted) {
          return;
        }
        if (active) {
          setError(extractApiError(err));
          setData({ products: [], total: 0, page, limit, totalPages: 1 });
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    gender,
    category,
    subcategory,
    search,
    sort,
    page,
    limit,
    featured,
    trending,
    newArrival,
    refreshTick,
  ]);

  return {
    products: data.products,
    total: data.total,
    page: data.page,
    limit: data.limit,
    totalPages: data.totalPages,
    isLoading,
    error,
    refetch,
  };
}

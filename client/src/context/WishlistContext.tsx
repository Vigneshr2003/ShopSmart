import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { api, extractApiError } from "../lib/api";
import { useAuth } from "../hooks/useAuth";
import type { Product } from "../types/product.types";
import { WishlistContext } from "./wishlistContextDef";

interface WishlistApiResponse {
  readonly products: Product[];
  readonly productIds: string[];
}

const EMPTY_PRODUCTS: Product[] = [];

/**
 * Keeps the authenticated user's MongoDB wishlist synchronized across every
 * ProductCard, ProductDetail page, and the /wishlist page with per-item
 * pending states to prevent duplicate requests.
 */
export function WishlistProvider({
  children,
}: {
  readonly children: ReactNode;
}) {
  const { isAuthenticated, user } = useAuth();
  const currentUserId = isAuthenticated && user ? user.id : null;

  const [products, setProducts] = useState<Product[]>([]);
  const [pendingIds, setPendingIds] = useState<Set<string>>(() => new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prevUserId, setPrevUserId] = useState<string | null>(currentUserId);

  if (currentUserId !== prevUserId) {
    setPrevUserId(currentUserId);
    setProducts([]);
    setPendingIds(new Set());
    setError(null);
    setIsLoading(Boolean(currentUserId));
  }

  const markPending = useCallback((productId: string, pending: boolean) => {
    setPendingIds((current) => {
      const next = new Set(current);
      if (pending) {
        next.add(productId);
      } else {
        next.delete(productId);
      }
      return next;
    });
  }, []);

  const loadWishlist = useCallback(async () => {
    if (!currentUserId) {
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const { data } = await api.get<WishlistApiResponse>("/wishlist");
      setProducts(data.products);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setIsLoading(false);
    }
  }, [currentUserId]);

  useEffect(() => {
    if (!currentUserId) {
      return;
    }

    let cancelled = false;
    api
      .get<WishlistApiResponse>("/wishlist")
      .then(({ data }) => {
        if (!cancelled) {
          setProducts(data.products);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(extractApiError(err));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [currentUserId]);

  const visibleProducts = currentUserId ? products : EMPTY_PRODUCTS;
  const visibleError = currentUserId ? error : null;
  const visibleLoading = currentUserId ? isLoading : false;

  const wishlistIds = useMemo(
    () => new Set(visibleProducts.map((item) => item.id)),
    [visibleProducts],
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.has(productId),
    [wishlistIds],
  );

  const isPending = useCallback(
    (productId: string) => pendingIds.has(productId),
    [pendingIds],
  );

  const toggleWishlist = useCallback(
    async (product: Product): Promise<void> => {
      if (!currentUserId || pendingIds.has(product.id)) {
        return;
      }

      const alreadySaved = wishlistIds.has(product.id);
      markPending(product.id, true);

      try {
        const { data } = alreadySaved
          ? await api.delete<WishlistApiResponse>(`/wishlist/${product.id}`)
          : await api.post<WishlistApiResponse>(`/wishlist/${product.id}`);
        setProducts(data.products);
        setError(null);
      } catch (err) {
        setError(extractApiError(err));
      } finally {
        markPending(product.id, false);
      }
    },
    [currentUserId, pendingIds, wishlistIds, markPending],
  );

  const removeFromWishlist = useCallback(
    async (productId: string): Promise<void> => {
      if (!currentUserId || pendingIds.has(productId)) {
        return;
      }

      markPending(productId, true);
      try {
        const { data } = await api.delete<WishlistApiResponse>(
          `/wishlist/${productId}`,
        );
        setProducts(data.products);
        setError(null);
      } catch (err) {
        setError(extractApiError(err));
      } finally {
        markPending(productId, false);
      }
    },
    [currentUserId, pendingIds, markPending],
  );

  return (
    <WishlistContext.Provider
      value={{
        products: visibleProducts,
        wishlistIds,
        pendingIds,
        isLoading: visibleLoading,
        error: visibleError,
        isWishlisted,
        isPending,
        toggleWishlist,
        removeFromWishlist,
        refetch: loadWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

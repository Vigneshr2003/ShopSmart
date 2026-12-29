import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { api, extractApiError } from "../lib/api";
import { useAuth } from "../hooks/useAuth";
import type { CartSummary } from "../types/cart.types";
import { CartContext } from "./cartContextDef";
import type { CartMutationResult } from "./cartContextDef";

const EMPTY_CART: CartSummary = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  listSubtotal: 0,
  totalDiscount: 0,
  currency: "INR",
  hasStockIssues: false,
};

interface CartMutationResponse extends CartSummary {
  readonly message?: string;
}

/**
 * Synchronizes the authenticated user's persistent MongoDB shopping bag across
 * the navbar count badge, ProductDetail page, and Cart page.
 */
export function CartProvider({ children }: { readonly children: ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const currentUserId = isAuthenticated && user ? user.id : null;

  const [cart, setCart] = useState<CartSummary>(EMPTY_CART);
  const [isLoading, setIsLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [pendingVariantIds, setPendingVariantIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [error, setError] = useState<string | null>(null);
  const [prevUserId, setPrevUserId] = useState<string | null>(currentUserId);

  if (currentUserId !== prevUserId) {
    setPrevUserId(currentUserId);
    setCart(EMPTY_CART);
    setError(null);
    setPendingVariantIds(new Set());
    setIsLoading(Boolean(currentUserId));
  }

  const markPending = useCallback((variantId: string, pending: boolean) => {
    setPendingVariantIds((current) => {
      const next = new Set(current);
      if (pending) {
        next.add(variantId);
      } else {
        next.delete(variantId);
      }
      return next;
    });
  }, []);

  const loadCart = useCallback(async () => {
    if (!currentUserId) {
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const { data } = await api.get<CartSummary>("/cart");
      setCart(data);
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
      .get<CartSummary>("/cart")
      .then(({ data }) => {
        if (!cancelled) {
          setCart(data);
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

  const visibleCart = currentUserId ? cart : EMPTY_CART;
  const visibleError = currentUserId ? error : null;
  const visibleLoading = currentUserId ? isLoading : false;

  const getVariantQuantity = useCallback(
    (productId: string, variantId: string) => {
      const found = visibleCart.items.find(
        (item) => item.productId === productId && item.variantId === variantId,
      );
      return found ? found.quantity : 0;
    },
    [visibleCart.items],
  );

  const addToCart = useCallback(
    async (params: {
      productId: string;
      variantId: string;
      quantity: number;
    }): Promise<CartMutationResult> => {
      if (!currentUserId) {
        return { ok: false, message: "Please log in to add items to your bag." };
      }

      setIsAdding(true);
      setError(null);
      try {
        const { data } = await api.post<CartMutationResponse>("/cart/items", params);
        setCart(data);
        return { ok: true, message: data.message ?? "Added to bag." };
      } catch (err) {
        const message = extractApiError(err);
        return { ok: false, message };
      } finally {
        setIsAdding(false);
      }
    },
    [currentUserId],
  );

  const updateQuantity = useCallback(
    async (params: {
      productId: string;
      variantId: string;
      quantity: number;
    }): Promise<CartMutationResult> => {
      if (!currentUserId) {
        return { ok: false, message: "Please log in to update your bag." };
      }

      markPending(params.variantId, true);
      try {
        const { data } = await api.patch<CartMutationResponse>(
          `/cart/items/${encodeURIComponent(params.variantId)}`,
          { productId: params.productId, quantity: params.quantity },
        );
        setCart(data);
        return { ok: true, message: data.message ?? "Quantity updated." };
      } catch (err) {
        return { ok: false, message: extractApiError(err) };
      } finally {
        markPending(params.variantId, false);
      }
    },
    [currentUserId, markPending],
  );

  const removeItem = useCallback(
    async (params: {
      productId: string;
      variantId: string;
    }): Promise<CartMutationResult> => {
      if (!currentUserId) {
        return { ok: false, message: "Please log in to update your bag." };
      }

      markPending(params.variantId, true);
      try {
        const { data } = await api.delete<CartMutationResponse>(
          `/cart/items/${encodeURIComponent(params.variantId)}`,
          { params: { productId: params.productId } },
        );
        setCart(data);
        return { ok: true, message: data.message ?? "Removed from bag." };
      } catch (err) {
        return { ok: false, message: extractApiError(err) };
      } finally {
        markPending(params.variantId, false);
      }
    },
    [currentUserId, markPending],
  );

  return (
    <CartContext.Provider
      value={{
        items: visibleCart.items,
        itemCount: visibleCart.itemCount,
        subtotal: visibleCart.subtotal,
        listSubtotal: visibleCart.listSubtotal,
        totalDiscount: visibleCart.totalDiscount,
        hasStockIssues: visibleCart.hasStockIssues,
        isLoading: visibleLoading,
        isAdding,
        pendingVariantIds,
        error: visibleError,
        getVariantQuantity,
        addToCart,
        updateQuantity,
        removeItem,
        refetch: loadCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

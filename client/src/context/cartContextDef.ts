import { createContext } from "react";
import type { CartItem } from "../types/cart.types";

export interface CartMutationResult {
  readonly ok: boolean;
  readonly message: string;
}

export interface CartContextValue {
  readonly items: readonly CartItem[];
  readonly itemCount: number;
  readonly subtotal: number;
  readonly listSubtotal: number;
  readonly totalDiscount: number;
  readonly hasStockIssues: boolean;
  readonly isLoading: boolean;
  readonly isAdding: boolean;
  readonly pendingVariantIds: ReadonlySet<string>;
  readonly error: string | null;
  readonly getVariantQuantity: (productId: string, variantId: string) => number;
  readonly addToCart: (params: {
    productId: string;
    variantId: string;
    quantity: number;
  }) => Promise<CartMutationResult>;
  readonly updateQuantity: (params: {
    productId: string;
    variantId: string;
    quantity: number;
  }) => Promise<CartMutationResult>;
  readonly removeItem: (params: {
    productId: string;
    variantId: string;
  }) => Promise<CartMutationResult>;
  readonly refetch: () => Promise<void>;
}

export const CartContext = createContext<CartContextValue | null>(null);

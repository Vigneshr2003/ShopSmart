import { createContext } from "react";
import type { Product } from "../types/product.types";

export interface WishlistContextValue {
  readonly products: readonly Product[];
  readonly wishlistIds: ReadonlySet<string>;
  readonly pendingIds: ReadonlySet<string>;
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly isWishlisted: (productId: string) => boolean;
  readonly isPending: (productId: string) => boolean;
  readonly toggleWishlist: (product: Product) => Promise<void>;
  readonly removeFromWishlist: (productId: string) => Promise<void>;
  readonly refetch: () => Promise<void>;
}

export const WishlistContext = createContext<WishlistContextValue | null>(null);

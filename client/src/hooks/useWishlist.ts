import { useContext } from "react";
import { WishlistContext } from "../context/wishlistContextDef";
import type { WishlistContextValue } from "../context/wishlistContextDef";

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used inside <WishlistProvider>.");
  }
  return ctx;
}

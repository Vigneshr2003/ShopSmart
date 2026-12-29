import { useContext } from "react";
import { CartContext } from "../context/cartContextDef";
import type { CartContextValue } from "../context/cartContextDef";

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return ctx;
}

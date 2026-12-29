import mongoose from "mongoose";
import { ProductModel } from "../../models/Product.js";
import type { IProduct } from "../../models/Product.js";
import { UserModel } from "../../models/User.js";
import type { CartItemDTO, CartSummaryDTO } from "../../types/cart.types.js";
import { computeSalePrice } from "../../types/product.types.js";

/**
 * Loads the authenticated user's cart from MongoDB and recalculates EVERY
 * price, discount, subtotal, and stock state directly from live Product records.
 * Client-submitted prices are never stored or trusted.
 */
export async function loadUserCart(userId: string): Promise<CartSummaryDTO> {
  const user = await UserModel.findById(userId, { cart: 1 }).lean();
  const rawItems = user?.cart ?? [];

  if (rawItems.length === 0) {
    return {
      items: [],
      itemCount: 0,
      subtotal: 0,
      listSubtotal: 0,
      totalDiscount: 0,
      currency: "INR",
      hasStockIssues: false,
    };
  }

  const productIds = Array.from(
    new Set(rawItems.map((entry) => entry.product.toString())),
  ).map((id) => new mongoose.Types.ObjectId(id));

  const productDocs = await ProductModel.find({
    _id: { $in: productIds },
  }).lean();

  const productMap = new Map<string, IProduct & { _id: mongoose.Types.ObjectId }>(
    productDocs.map((doc) => [doc._id.toString(), doc]),
  );

  const items: CartItemDTO[] = [];
  let itemCount = 0;
  let subtotal = 0;
  let listSubtotal = 0;
  let hasStockIssues = false;

  for (const entry of rawItems) {
    const product = productMap.get(entry.product.toString());
    if (!product) {
      // Product was removed from the database; skip it safely from display.
      continue;
    }

    const variant = (product.variants ?? []).find(
      (v) => v.id === entry.variantId,
    );

    const availableStock = product.isActive && variant ? variant.stock : 0;
    const isVariantMissing = !variant;
    const isInactive = !product.isActive;

    let stockIssue: string | null = null;
    if (isInactive) {
      stockIssue = "This product is no longer available.";
    } else if (isVariantMissing) {
      stockIssue = "Selected variant is no longer available.";
    } else if (availableStock <= 0) {
      stockIssue = "Out of stock.";
    } else if (entry.quantity > availableStock) {
      stockIssue = `Only ${availableStock} left in stock.`;
    }

    const isAvailable = stockIssue === null;
    if (!isAvailable) {
      hasStockIssues = true;
    }

    const listPrice = product.price;
    const unitPrice = computeSalePrice(product.price, product.discountPercentage);
    const lineTotal = unitPrice * entry.quantity;

    itemCount += entry.quantity;
    subtotal += lineTotal;
    listSubtotal += listPrice * entry.quantity;

    items.push({
      productId: product._id.toString(),
      variantId: entry.variantId,
      variantSku: variant?.sku ?? product.sku,
      productSlug: product.slug,
      title: product.title,
      brand: product.brand,
      image: product.thumbnail || product.images[0] || "",
      color: variant?.color ?? null,
      size: variant?.size ?? null,
      quantity: entry.quantity,
      unitPrice,
      listPrice,
      discountPercentage: product.discountPercentage,
      lineTotal,
      availableStock,
      isAvailable,
      stockIssue,
      addedAt: entry.addedAt.toISOString(),
    });
  }

  return {
    items,
    itemCount,
    subtotal,
    listSubtotal,
    totalDiscount: Math.max(0, listSubtotal - subtotal),
    currency: "INR",
    hasStockIssues,
  };
}

/**
 * Revalidates live inventory before a future checkout step.
 * Cart additions never permanently deduct stock — inventory must be checked
 * and atomically reserved only during checkout/order creation.
 */
export async function revalidateCartInventory(userId: string): Promise<{
  ok: boolean;
  cart: CartSummaryDTO;
  issues: { variantId: string; title: string; reason: string }[];
}> {
  const cart = await loadUserCart(userId);
  const issues = cart.items
    .filter((item) => !item.isAvailable && item.stockIssue)
    .map((item) => ({
      variantId: item.variantId,
      title: item.title,
      reason: item.stockIssue as string,
    }));

  return {
    ok: cart.items.length > 0 && issues.length === 0,
    cart,
    issues,
  };
}

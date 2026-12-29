import mongoose from "mongoose";
import type { Request, Response } from "express";
import { z } from "zod";
import { ProductModel } from "../models/Product.js";
import { UserModel } from "../models/User.js";
import { loadUserCart } from "../modules/cart/cartService.js";

const addCartItemSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required."),
  variantId: z.string().trim().min(1, "Variant ID is required."),
  quantity: z
    .number()
    .int("Quantity must be a whole number.")
    .min(1, "Quantity must be at least 1.")
    .max(99, "Maximum 99 units per request."),
});

const updateCartItemSchema = z.object({
  productId: z.string().trim().min(1).optional(),
  quantity: z
    .number()
    .int("Quantity must be a whole number.")
    .min(1, "Quantity must be at least 1.")
    .max(99, "Maximum 99 units per item."),
});

/** GET /api/cart — returns DB-recalculated cart items, prices, and stock states. */
export async function getCart(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const cart = await loadUserCart(req.user.id);
  res.status(200).json(cart);
}

/**
 * POST /api/cart/items — adds a specific product variant to the authenticated
 * user's cart. Increments quantity if the exact (productId, variantId) already
 * exists; ignores any client-submitted prices. Does NOT deduct inventory stock.
 */
export async function addCartItem(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const parsed = addCartItemSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid cart item request.",
    });
    return;
  }

  const { productId, variantId, quantity } = parsed.data;
  if (!mongoose.isValidObjectId(productId)) {
    res.status(400).json({ message: "Invalid product ID." });
    return;
  }

  const product = await ProductModel.findOne({
    _id: productId,
    isActive: true,
  }).lean();

  if (!product) {
    res.status(404).json({ message: "Product not found or unavailable." });
    return;
  }

  const variant = (product.variants ?? []).find((v) => v.id === variantId);
  if (!variant) {
    res.status(404).json({
      message: "Selected product variant was not found.",
    });
    return;
  }

  if (variant.stock <= 0) {
    res.status(409).json({
      message: "This variant is currently out of stock.",
    });
    return;
  }

  const user = await UserModel.findById(req.user.id, { cart: 1 }).lean();
  if (!user) {
    res.status(401).json({ message: "Account not found." });
    return;
  }

  const productObjectId = new mongoose.Types.ObjectId(productId);
  const existingItem = (user.cart ?? []).find(
    (entry) =>
      entry.product.toString() === productId && entry.variantId === variantId,
  );
  const nextQuantity = (existingItem?.quantity ?? 0) + quantity;

  if (nextQuantity > variant.stock) {
    const remaining = Math.max(0, variant.stock - (existingItem?.quantity ?? 0));
    res.status(409).json({
      message:
        remaining === 0
          ? `You already have all ${variant.stock} available unit${variant.stock === 1 ? "" : "s"} in your bag.`
          : `Only ${remaining} more unit${remaining === 1 ? "" : "s"} can be added (${variant.stock} in stock).`,
    });
    return;
  }

  if (existingItem) {
    await UserModel.updateOne(
      {
        _id: req.user.id,
        cart: {
          $elemMatch: {
            product: productObjectId,
            variantId,
          },
        },
      },
      {
        $set: { "cart.$.quantity": nextQuantity },
      },
    );
  } else {
    await UserModel.updateOne(
      { _id: req.user.id },
      {
        $push: {
          cart: {
            product: productObjectId,
            variantId,
            quantity,
            addedAt: new Date(),
          },
        },
      },
    );
  }

  const cart = await loadUserCart(req.user.id);
  res.status(200).json({
    message: existingItem ? "Bag quantity updated." : "Added to bag.",
    ...cart,
  });
}

/**
 * PATCH /api/cart/items/:variantId — updates a cart item's quantity after
 * validating live variant stock in MongoDB.
 */
export async function updateCartItem(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const variantId =
    typeof req.params.variantId === "string" ? req.params.variantId.trim() : "";
  if (!variantId) {
    res.status(400).json({ message: "Variant ID is required." });
    return;
  }

  const parsed = updateCartItemSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid quantity update.",
    });
    return;
  }

  const user = await UserModel.findById(req.user.id, { cart: 1 }).lean();
  const targetEntry = (user?.cart ?? []).find(
    (entry) =>
      entry.variantId === variantId &&
      (!parsed.data.productId ||
        entry.product.toString() === parsed.data.productId),
  );

  if (!targetEntry) {
    res.status(404).json({ message: "Cart item not found." });
    return;
  }

  const product = await ProductModel.findOne({
    _id: targetEntry.product,
    isActive: true,
  }).lean();

  const variant = product?.variants?.find((v) => v.id === variantId);
  if (!product || !variant) {
    res.status(409).json({
      message: "This variant is no longer available. Please remove it from your bag.",
    });
    return;
  }

  if (variant.stock <= 0) {
    res.status(409).json({
      message: "This variant is currently out of stock.",
    });
    return;
  }

  if (parsed.data.quantity > variant.stock) {
    res.status(409).json({
      message: `Only ${variant.stock} unit${variant.stock === 1 ? "" : "s"} available in stock.`,
    });
    return;
  }

  await UserModel.updateOne(
    {
      _id: req.user.id,
      cart: {
        $elemMatch: {
          product: targetEntry.product,
          variantId,
        },
      },
    },
    {
      $set: { "cart.$.quantity": parsed.data.quantity },
    },
  );

  const cart = await loadUserCart(req.user.id);
  res.status(200).json({
    message: "Quantity updated.",
    ...cart,
  });
}

/** DELETE /api/cart/items/:variantId — removes a specific variant from the bag. */
export async function removeCartItem(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const variantId =
    typeof req.params.variantId === "string" ? req.params.variantId.trim() : "";
  if (!variantId) {
    res.status(400).json({ message: "Variant ID is required." });
    return;
  }

  const rawProductId =
    typeof req.query.productId === "string" ? req.query.productId.trim() : "";
  const pullQuery: Record<string, unknown> = { variantId };
  if (rawProductId && mongoose.isValidObjectId(rawProductId)) {
    pullQuery.product = new mongoose.Types.ObjectId(rawProductId);
  }

  await UserModel.updateOne(
    { _id: req.user.id },
    { $pull: { cart: pullQuery } },
  );

  const cart = await loadUserCart(req.user.id);
  res.status(200).json({
    message: "Removed from bag.",
    ...cart,
  });
}

/** DELETE /api/cart — clears all items from the authenticated user's bag. */
export async function clearCart(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  await UserModel.updateOne({ _id: req.user.id }, { $set: { cart: [] } });
  const cart = await loadUserCart(req.user.id);
  res.status(200).json({
    message: "Bag cleared.",
    ...cart,
  });
}

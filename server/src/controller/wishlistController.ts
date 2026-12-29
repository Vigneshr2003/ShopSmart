import mongoose from "mongoose";
import type { Request, Response } from "express";
import { ProductModel, toProductDTO } from "../models/Product.js";
import type { IProduct } from "../models/Product.js";
import { UserModel } from "../models/User.js";
import type { ProductDTO } from "../types/product.types.js";

async function loadUserWishlist(userId: string): Promise<{
  products: ProductDTO[];
  productIds: string[];
}> {
  const user = await UserModel.findById(userId, { wishlist: 1 }).lean();
  const rawIds = user?.wishlist ?? [];
  if (rawIds.length === 0) {
    return { products: [], productIds: [] };
  }

  const docs = await ProductModel.find({
    _id: { $in: rawIds },
    isActive: true,
  }).lean();

  // Preserve the user's wishlist order (most recently added first if desired — here newest-added last matches $addToSet order).
  const docMap = new Map<string, IProduct & { _id: mongoose.Types.ObjectId }>(
    docs.map((doc) => [doc._id.toString(), doc]),
  );

  const products: ProductDTO[] = [];
  const productIds: string[] = [];

  for (const id of rawIds) {
    const key = id.toString();
    const doc = docMap.get(key);
    if (doc) {
      products.push(toProductDTO(doc));
      productIds.push(key);
    }
  }

  return { products, productIds };
}

/** GET /api/wishlist — returns the authenticated user's persisted wishlist. */
export async function getWishlist(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const payload = await loadUserWishlist(req.user.id);
  res.status(200).json(payload);
}

/** POST /api/wishlist/:productId — idempotently adds a product using $addToSet. */
export async function addToWishlist(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const productId = typeof req.params.productId === "string"
    ? req.params.productId.trim()
    : "";

  if (!mongoose.isValidObjectId(productId)) {
    res.status(400).json({ message: "Invalid product ID." });
    return;
  }

  const productExists = await ProductModel.exists({
    _id: productId,
    isActive: true,
  });

  if (!productExists) {
    res.status(404).json({ message: "Product not found." });
    return;
  }

  await UserModel.updateOne(
    { _id: req.user.id },
    { $addToSet: { wishlist: new mongoose.Types.ObjectId(productId) } },
  );

  const payload = await loadUserWishlist(req.user.id);
  res.status(200).json({
    message: "Added to wishlist.",
    ...payload,
  });
}

/** DELETE /api/wishlist/:productId — removes a product using $pull. */
export async function removeFromWishlist(
  req: Request,
  res: Response,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const productId = typeof req.params.productId === "string"
    ? req.params.productId.trim()
    : "";

  if (!mongoose.isValidObjectId(productId)) {
    res.status(400).json({ message: "Invalid product ID." });
    return;
  }

  await UserModel.updateOne(
    { _id: req.user.id },
    { $pull: { wishlist: new mongoose.Types.ObjectId(productId) } },
  );

  const payload = await loadUserWishlist(req.user.id);
  res.status(200).json({
    message: "Removed from wishlist.",
    ...payload,
  });
}

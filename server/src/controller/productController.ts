import type { Request, Response } from "express";
import { productQuerySchema } from "../modules/products/productSchemas.js";
import {
  findProductByIdentifier,
  queryProducts,
} from "../modules/products/productService.js";
import { isValidCategorySubcategory } from "../types/product.types.js";

/**
 * Public catalog listing endpoint: GET /api/products
 * Supports gender, category, subcategory, search, sort, page, limit,
 * featured, trending, and newArrival filters.
 */
export async function getProducts(req: Request, res: Response): Promise<void> {
  const parsed = productQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid product query parameters.",
    });
    return;
  }

  const { category, subcategory } = parsed.data;
  if (category && subcategory && !isValidCategorySubcategory(category, subcategory)) {
    res.status(400).json({
      message: `Subcategory "${subcategory}" does not belong to category "${category}".`,
    });
    return;
  }

  const result = await queryProducts(parsed.data);
  res.status(200).json(result);
}

/**
 * Public single product endpoint: GET /api/products/:identifier
 * Accepts a MongoDB ObjectId, slug, or SKU.
 */
export async function getProduct(req: Request, res: Response): Promise<void> {
  const rawIdentifier = req.params.identifier;
  const identifier = typeof rawIdentifier === "string" ? rawIdentifier : "";

  if (!identifier.trim()) {
    res.status(400).json({ message: "Product identifier is required." });
    return;
  }

  const product = await findProductByIdentifier(identifier);
  if (!product) {
    res.status(404).json({ message: "Product not found." });
    return;
  }

  res.status(200).json({ product });
}

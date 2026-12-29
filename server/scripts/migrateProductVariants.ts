import mongoose from "mongoose";
import { ENV } from "../src/config/env.js";
import { ProductModel } from "../src/models/Product.js";
import type { ProductVariant } from "../src/types/product.types.js";

const isDryRun = process.argv.includes("--dry-run");

function skuToken(value: string): string {
  const cleaned = value
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "STD";
}

function stableHash(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Generates deterministic demo variant stock for an existing product.
 * - Preserves 0 stock if the source product is out of stock.
 * - For multi-color + multi-size products, intentionally marks a few variants
 *   as 0 stock so color-specific size availability can be tested realistically,
 *   while guaranteeing each color has at least one in-stock size.
 */
function buildDemoVariants(params: {
  sku: string;
  colors: string[];
  sizes: string[];
  stock: number;
}): ProductVariant[] {
  const { sku, colors, sizes, stock } = params;
  const cleanColors = colors.map((c) => c.trim()).filter(Boolean);
  const cleanSizes = sizes.map((s) => s.trim()).filter(Boolean);
  const baseSeed = stableHash(sku);
  const variants: ProductVariant[] = [];

  if (cleanColors.length === 0 && cleanSizes.length === 0) {
    return [
      {
        id: `${sku.toLowerCase()}-default`,
        sku: `${sku}-DEF`,
        color: null,
        size: null,
        stock: Math.max(0, stock),
      },
    ];
  }

  if (cleanColors.length > 0 && cleanSizes.length === 0) {
    const perColor = Math.max(1, Math.floor(stock / cleanColors.length));
    cleanColors.forEach((color, cIdx) => {
      const token = skuToken(color);
      const demoStock =
        stock <= 0 ? 0 : Math.max(1, Math.min(12, perColor + ((baseSeed + cIdx) % 4) - 1));
      variants.push({
        id: `${sku.toLowerCase()}-${token.toLowerCase()}`,
        sku: `${sku}-${token}`,
        color,
        size: null,
        stock: demoStock,
      });
    });
    return variants;
  }

  if (cleanColors.length === 0 && cleanSizes.length > 0) {
    cleanSizes.forEach((size, sIdx) => {
      const token = skuToken(size);
      const isOosDemo = stock > 0 && cleanSizes.length >= 3 && sIdx === (baseSeed % cleanSizes.length);
      const demoStock = stock <= 0 || isOosDemo ? 0 : 2 + ((baseSeed + sIdx * 3) % 7);
      variants.push({
        id: `${sku.toLowerCase()}-${token.toLowerCase()}`,
        sku: `${sku}-${token}`,
        color: null,
        size,
        stock: demoStock,
      });
    });
    return variants;
  }

  // Both colors & sizes exist: build full color × size matrix.
  cleanColors.forEach((color, cIdx) => {
    const colorToken = skuToken(color);
    const oosIndexForColor =
      stock > 0 && cleanSizes.length >= 3
        ? (baseSeed + cIdx * 2) % cleanSizes.length
        : -1;

    cleanSizes.forEach((size, sIdx) => {
      const sizeToken = skuToken(size);
      const demoStock =
        stock <= 0 || sIdx === oosIndexForColor
          ? 0
          : 1 + ((baseSeed + cIdx * 5 + sIdx * 3) % 8);

      variants.push({
        id: `${sku.toLowerCase()}-${colorToken.toLowerCase()}-${sizeToken.toLowerCase()}`,
        sku: `${sku}-${colorToken}-${sizeToken}`,
        color,
        size,
        stock: demoStock,
      });
    });
  });

  // Safety guarantee: if source product had stock > 0, ensure at least 1 variant is in stock.
  if (stock > 0 && variants.every((v) => v.stock === 0) && variants[0]) {
    variants[0].stock = Math.max(1, stock);
  }

  return variants;
}

async function main(): Promise<void> {
  console.log(
    `\n[ShopSmart Variant Migration] Mode: ${isDryRun ? "DRY RUN (no writes)" : "WRITE"}`,
  );

  if (ENV.nodeEnv !== "development" && ENV.nodeEnv !== "test") {
    throw new Error(
      `Refusing to migrate demo variants because NODE_ENV="${ENV.nodeEnv}".`,
    );
  }

  if (!ENV.mongoUri) {
    throw new Error("MONGO_URI is not set in server/.env.");
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(ENV.mongoUri);

  try {
    console.log(`[ShopSmart Variant Migration] Target DB: "${mongoose.connection.name}"`);

    const products = await ProductModel.find({}).sort({ sku: 1 }).lean();
    let migrated = 0;
    let skipped = 0;
    let totalVariants = 0;
    let oosVariants = 0;

    for (const product of products) {
      if (Array.isArray(product.variants) && product.variants.length > 0) {
        skipped += 1;
        totalVariants += product.variants.length;
        oosVariants += product.variants.filter((v) => v.stock === 0).length;
        continue;
      }

      const variants = buildDemoVariants({
        sku: product.sku,
        colors: product.colors ?? [],
        sizes: product.sizes ?? [],
        stock: product.stock ?? 0,
      });

      const summedStock = variants.reduce((sum, v) => sum + v.stock, 0);
      totalVariants += variants.length;
      oosVariants += variants.filter((v) => v.stock === 0).length;

      if (!isDryRun) {
        await ProductModel.updateOne(
          { _id: product._id },
          {
            $set: {
              variants,
              stock: summedStock,
            },
          },
        );
      }

      migrated += 1;
      if (migrated <= 3) {
        console.log(
          `  Sample ${product.sku} (${product.subcategory}): ${variants.length} variants, total stock ${summedStock}`,
        );
      }
    }

    console.log("\n[ShopSmart Variant Migration] Summary:");
    console.log(`  Total products scanned : ${products.length}`);
    console.log(`  ${isDryRun ? "Would migrate" : "Migrated"}          : ${migrated}`);
    console.log(`  Skipped (has variants) : ${skipped}`);
    console.log(`  Total variants         : ${totalVariants}`);
    console.log(`  Demo OOS variants (0)  : ${oosVariants}`);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error("[ShopSmart Variant Migration] Failed:", err);
  process.exit(1);
});

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { ENV } from "../src/config/env.js";
import { ProductModel } from "../src/models/Product.js";
import { seedProductSchema } from "../src/modules/products/productSchemas.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SEED_FILE = path.resolve(__dirname, "../seed-data/products.json");
const UPLOADS_DIR = path.resolve(__dirname, "../uploads/shopsmart-seed");
const LOCAL_PREFIX = "/uploads/shopsmart-seed/";

const isDryRun = process.argv.includes("--dry-run");

async function main(): Promise<void> {
  console.log(`\n[ShopSmart Seed] Mode: ${isDryRun ? "DRY RUN (no writes)" : "WRITE"}`);

  // Safety guard: refuse to seed production or unset environments.
  if (ENV.nodeEnv !== "development" && ENV.nodeEnv !== "test") {
    throw new Error(
      `Refusing to seed because NODE_ENV="${ENV.nodeEnv}". Set NODE_ENV=development for demo seeding.`,
    );
  }

  if (!ENV.mongoUri) {
    throw new Error("MONGO_URI is not set in server/.env.");
  }

  // 1. Load & validate every product record before connecting or writing.
  const rawContent = await fs.readFile(SEED_FILE, "utf8");
  const rawArray: unknown = JSON.parse(rawContent);
  if (!Array.isArray(rawArray)) {
    throw new Error("products.json must contain a JSON array.");
  }

  const seenSkus = new Set<string>();
  const seenSlugs = new Set<string>();
  const validatedProducts = [];
  const validationErrors: string[] = [];

  for (let i = 0; i < rawArray.length; i += 1) {
    const parsed = seedProductSchema.safeParse(rawArray[i]);
    if (!parsed.success) {
      validationErrors.push(
        `Record #${i + 1}: ${parsed.error.issues.map((e) => `${e.path.join(".")}: ${e.message}`).join("; ")}`,
      );
      continue;
    }

    const item = parsed.data;
    if (seenSkus.has(item.sku)) {
      validationErrors.push(`Duplicate SKU in seed file: ${item.sku}`);
      continue;
    }
    if (seenSlugs.has(item.slug)) {
      validationErrors.push(`Duplicate slug in seed file: ${item.slug}`);
      continue;
    }

    // Confirm every local /uploads/shopsmart-seed/*.webp image actually exists on disk.
    const allUrls = Array.from(new Set([item.thumbnail, ...item.images]));
    for (const url of allUrls) {
      if (url.startsWith(LOCAL_PREFIX)) {
        const filename = url.slice(LOCAL_PREFIX.length);
        const filePath = path.join(UPLOADS_DIR, filename);
        try {
          await fs.access(filePath);
        } catch {
          validationErrors.push(
            `Missing local image for SKU ${item.sku}: ${url}`,
          );
        }
      }
    }

    seenSkus.add(item.sku);
    seenSlugs.add(item.slug);
    validatedProducts.push(item);
  }

  if (validationErrors.length > 0) {
    console.error("\n[ShopSmart Seed] Validation failed:");
    for (const err of validationErrors) {
      console.error(`  - ${err}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log(`[ShopSmart Seed] Validated ${validatedProducts.length} seed records and local WebP assets.`);

  // 2. Connect and inspect the target database (never printing the URI).
  mongoose.set("strictQuery", true);
  await mongoose.connect(ENV.mongoUri);

  try {
    const dbName = mongoose.connection.name;
    const isLocalHost = /localhost|127\.0\.0\.1/i.test(ENV.mongoUri);
    console.log(`[ShopSmart Seed] Target DB: "${dbName}" (${isLocalHost ? "local" : "remote"})`);

    if (/prod/i.test(dbName)) {
      throw new Error(`Refusing to seed database "${dbName}" because its name looks like production.`);
    }

    // 3. Check for SKU or slug conflicts with existing database documents.
    const existingDocs = await ProductModel.find(
      {
        $or: [
          { sku: { $in: Array.from(seenSkus) } },
          { slug: { $in: Array.from(seenSlugs) } },
        ],
      },
      { sku: 1, slug: 1 },
    ).lean();

    const existingBySku = new Map(existingDocs.map((doc) => [doc.sku, doc]));
    const existingBySlug = new Map(existingDocs.map((doc) => [doc.slug, doc]));

    const conflicts: string[] = [];
    let toInsert = 0;
    let toSkip = 0;

    for (const item of validatedProducts) {
      const bySku = existingBySku.get(item.sku);
      const bySlug = existingBySlug.get(item.slug);

      if (bySku && bySku.slug !== item.slug) {
        conflicts.push(
          `SKU "${item.sku}" exists with different slug "${bySku.slug}" (seed expects "${item.slug}").`,
        );
      } else if (bySlug && bySlug.sku !== item.sku) {
        conflicts.push(
          `Slug "${item.slug}" exists under different SKU "${bySlug.sku}" (seed expects "${item.sku}").`,
        );
      } else if (bySku) {
        toSkip += 1;
      } else {
        toInsert += 1;
      }
    }

    if (conflicts.length > 0) {
      console.error("\n[ShopSmart Seed] Conflicts detected — stopping safely with no changes:");
      for (const conflict of conflicts) {
        console.error(`  - ${conflict}`);
      }
      process.exitCode = 1;
      return;
    }

    console.log(`[ShopSmart Seed] Plan -> insert: ${toInsert}, skip (already exist): ${toSkip}, failed: 0`);

    if (isDryRun) {
      console.log("[ShopSmart Seed] Dry run complete. No database records were modified.");
    } else {
      let inserted = 0;
      let skipped = 0;
      let failed = 0;

      for (const item of validatedProducts) {
        try {
          const result = await ProductModel.updateOne(
            { sku: item.sku },
            { $setOnInsert: item },
            { upsert: true },
          );
          if (result.upsertedCount > 0) {
            inserted += 1;
          } else {
            skipped += 1;
          }
        } catch (err) {
          failed += 1;
          console.error(`  Failed SKU ${item.sku}:`, err instanceof Error ? err.message : err);
        }
      }

      console.log(`\n[ShopSmart Seed] Write complete -> inserted: ${inserted}, skipped: ${skipped}, failed: ${failed}`);
      if (failed > 0) {
        process.exitCode = 1;
      }
    }

    // 4. Print final database breakdown across the intended storefront routes.
    const totalInDb = await ProductModel.countDocuments({ isActive: true });
    const seedSkuCount = await ProductModel.countDocuments({
      sku: { $in: Array.from(seenSkus) },
    });

    const routeChecks: readonly [string, Record<string, unknown>][] = [
      ["/men/clothing", { gender: { $in: ["men", "unisex"] }, category: "clothing" }],
      ["/men/clothing/shirts", { gender: { $in: ["men", "unisex"] }, category: "clothing", subcategory: "shirts" }],
      ["/men/clothing/t-shirts", { gender: { $in: ["men", "unisex"] }, category: "clothing", subcategory: "t-shirts" }],
      ["/men/clothing/trousers", { gender: { $in: ["men", "unisex"] }, category: "clothing", subcategory: "trousers" }],
      ["/men/clothing/jeans", { gender: { $in: ["men", "unisex"] }, category: "clothing", subcategory: "jeans" }],
      ["/men/footwear", { gender: { $in: ["men", "unisex"] }, category: "footwear" }],
      ["/men/footwear/shoes", { gender: { $in: ["men", "unisex"] }, category: "footwear", subcategory: "shoes" }],
      ["/men/accessories/watches", { gender: { $in: ["men", "unisex"] }, category: "accessories", subcategory: "watches" }],
      ["/men/accessories/sunglasses", { gender: { $in: ["men", "unisex"] }, category: "accessories", subcategory: "sunglasses" }],
      ["/women/clothing", { gender: { $in: ["women", "unisex"] }, category: "clothing" }],
      ["/women/clothing/dresses", { gender: { $in: ["women", "unisex"] }, category: "clothing", subcategory: "dresses" }],
      ["/women/clothing/tops", { gender: { $in: ["women", "unisex"] }, category: "clothing", subcategory: "tops" }],
      ["/women/clothing/shirts", { gender: { $in: ["women", "unisex"] }, category: "clothing", subcategory: "shirts" }],
      ["/women/footwear", { gender: { $in: ["women", "unisex"] }, category: "footwear" }],
      ["/women/footwear/shoes", { gender: { $in: ["women", "unisex"] }, category: "footwear", subcategory: "shoes" }],
      ["/women/accessories/bags", { gender: { $in: ["women", "unisex"] }, category: "accessories", subcategory: "bags" }],
      ["/women/accessories/sunglasses", { gender: { $in: ["women", "unisex"] }, category: "accessories", subcategory: "sunglasses" }],
    ];

    console.log(`\n[ShopSmart Seed] DB Totals -> active products: ${totalInDb}, seed SKUs present: ${seedSkuCount}/${validatedProducts.length}`);
    for (const [route, filter] of routeChecks) {
      const count = await ProductModel.countDocuments({ isActive: true, ...filter });
      console.log(`  ${route.padEnd(32)} -> ${count}`);
    }
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("[ShopSmart Seed] Error:", error instanceof Error ? error.message : error);
  process.exit(1);
});

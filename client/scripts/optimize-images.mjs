import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..", "src/assets/images");
const OUT = path.join(ROOT, "optimized");

await fs.mkdir(OUT, { recursive: true });

async function statsKB(filePath) {
  const s = await fs.stat(filePath);
  return Math.round((s.size / 1024) * 10) / 10;
}

async function emitVariants(srcRel, outBase, widths, quality = 80, crop = null) {
  const srcPath = path.join(ROOT, srcRel);
  const meta = await sharp(srcPath).metadata();
  const origKB = await statsKB(srcPath);

  const outputs = [];
  for (const w of widths) {
    let pipeline = sharp(srcPath);
    if (crop) {
      pipeline = pipeline.extract({
        left: Math.round(meta.width * crop.x),
        top: Math.round(meta.height * crop.y),
        width: Math.round(meta.width * crop.w),
        height: Math.round(meta.height * crop.h),
      });
    }
    const targetW = crop ? Math.min(w, Math.round(meta.width * crop.w)) : Math.min(w, meta.width);
    const outName = `${outBase}-${w}.webp`;
    const outPath = path.join(OUT, outName);
    await pipeline
      .resize({ width: targetW, withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toFile(outPath);

    outputs.push({ name: outName, width: targetW, kb: await statsKB(outPath) });
  }

  return { src: srcRel, origDim: `${meta.width}x${meta.height}`, origKB, outputs };
}

const results = [
  // Hero desktop slides (wide 16:9)
  await emitVariants("hero/hero-men.jpg", "hero-men", [1200, 1920], 78),
  await emitVariants("hero/hero-women.jpg", "hero-women", [1200, 1920], 78),
  // Dedicated mobile portrait heroes (3:4)
  await emitVariants("collections/collection-men.jpg", "hero-men-mobile", [480, 768], 78),
  await emitVariants("hero/hero-mobile.jpg", "hero-women-mobile", [480, 768], 78),
  // Collections & Shop the Look
  await emitVariants("collections/collection-men.jpg", "collection-men", [480, 768, 1200], 80),
  await emitVariants("collections/collection-women.jpg", "collection-women", [480, 768, 1200], 80),
  await emitVariants("collections/shop-the-look.jpg", "shop-the-look", [480, 768, 1200], 80),
  // Men-accurate clothing detail crops
  await emitVariants("collections/collection-men.jpg", "men-shirts", [480, 768], 82, {
    x: 0.24, y: 0.14, w: 0.52, h: 0.52,
  }),
  await emitVariants("hero/hero-men.jpg", "men-overshirt", [480, 768], 82, {
    x: 0.56, y: 0.02, w: 0.30, h: 0.72,
  }),
  await emitVariants("hero/hero-men.jpg", "men-tshirts", [480, 768], 82, {
    x: 0.61, y: 0.18, w: 0.20, h: 0.36,
  }),
  // Core category & product photographs
  await emitVariants("categories/cat-trousers.jpg", "cat-trousers", [480, 768], 80),
  await emitVariants("categories/cat-shoes.jpg", "cat-shoes", [480, 768], 80),
  await emitVariants("categories/cat-shirts.jpg", "women-shirts", [480, 768], 80),
  await emitVariants("categories/cat-tshirts.jpg", "women-tshirts", [480, 768], 80),
  await emitVariants("categories/cat-dresses.jpg", "women-dresses", [480, 768], 80),
  await emitVariants("categories/cat-tops.jpg", "women-tops", [480, 768], 80),
  await emitVariants("categories/cat-bags.jpg", "women-bags", [480], 84),
  await emitVariants("categories/cat-sunglasses.jpg", "women-sunglasses", [480], 84),
  await emitVariants("products/prod-ivory-trench.jpg", "prod-ivory-trench", [480, 768], 82),
];

console.table(
  results.map((r) => ({
    Source: r.src,
    Original: `${r.origDim} (${r.origKB} KB)`,
    Variants: r.outputs.map((o) => `${o.name}: ${o.kb} KB`).join(" | "),
  })),
);

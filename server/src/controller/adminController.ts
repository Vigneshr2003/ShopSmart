import mongoose from "mongoose";
import type { Request, Response } from "express";
import { z } from "zod";
import { OrderModel, toOrderDTO } from "../models/Order.js";
import { PaymentModel } from "../models/Payment.js";
import { ProductModel, toProductDTO } from "../models/Product.js";
import { UserModel } from "../models/User.js";
import { restoreVariantStock } from "../modules/orders/orderService.js";
import { toPublicUser } from "../types/auth.types.js";
import {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from "../types/order.types.js";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_GENDERS,
  PRODUCT_SUBCATEGORIES,
  isValidCategorySubcategory,
} from "../types/product.types.js";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function skuToken(value: string): string {
  return (
    value
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "STD"
  );
}

const variantInputSchema = z.object({
  id: z.string().trim().min(1).optional(),
  sku: z.string().trim().min(1, "Variant SKU is required."),
  color: z
    .string()
    .trim()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  size: z
    .string()
    .trim()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  stock: z.number().int("Variant stock must be a whole number.").min(0),
});

const imageUrlSchema = z
  .string()
  .trim()
  .min(1)
  .refine(
    (v) => v.startsWith("https://") || v.startsWith("http://") || v.startsWith("/uploads/"),
    "Image URL must start with https://, http://, or /uploads/.",
  );

const productPayloadSchema = z
  .object({
    sku: z.string().trim().min(2, "SKU is required."),
    slug: z
      .string()
      .trim()
      .min(2, "Slug is required.")
      .toLowerCase()
      .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
    title: z.string().trim().min(2, "Title is required.").max(140),
    description: z.string().trim().min(5, "Description is required.").max(2000),
    brand: z.string().trim().min(1, "Brand is required.").max(80),
    gender: z.enum(PRODUCT_GENDERS),
    category: z.enum(PRODUCT_CATEGORIES),
    subcategory: z.enum(PRODUCT_SUBCATEGORIES),
    price: z.number().int("Price must be an integer INR amount.").min(0),
    discountPercentage: z.number().min(0).max(100).default(0),
    thumbnail: imageUrlSchema,
    images: z.array(imageUrlSchema).min(1, "Provide at least one product image."),
    variants: z.array(variantInputSchema).min(1, "Add at least one product variant."),
    isFeatured: z.boolean().default(false),
    isTrending: z.boolean().default(false),
    isNewArrival: z.boolean().default(false),
    isActive: z.boolean().default(true),
  })
  .refine((d) => isValidCategorySubcategory(d.category, d.subcategory), {
    message: "Selected subcategory does not belong to the chosen category.",
    path: ["subcategory"],
  });

const updateVariantStockSchema = z.object({
  productId: z.string().trim().min(1),
  variantId: z.string().trim().min(1),
  stock: z.number().int("Stock must be a whole number.").min(0).max(100000),
});

const updateOrderStatusSchema = z.object({
  orderStatus: z.enum(ORDER_STATUSES),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  cancellationReason: z.string().trim().max(300).optional(),
});

function normalizeVariants(
  baseSku: string,
  inputs: z.infer<typeof variantInputSchema>[],
) {
  const seenIds = new Set<string>();
  const seenSkus = new Set<string>();

  return inputs.map((item) => {
    const cleanSku = item.sku.trim();
    if (seenSkus.has(cleanSku)) {
      throw new Error(`Duplicate variant SKU "${cleanSku}".`);
    }
    seenSkus.add(cleanSku);

    const colorPart = item.color ? `-${skuToken(item.color).toLowerCase()}` : "";
    const sizePart = item.size ? `-${skuToken(item.size).toLowerCase()}` : "";
    const generatedId =
      item.id?.trim() ||
      `${baseSku.toLowerCase()}${colorPart}${sizePart || (colorPart ? "" : "-default")}`;

    if (seenIds.has(generatedId)) {
      throw new Error(`Duplicate variant identifier "${generatedId}".`);
    }
    seenIds.add(generatedId);

    return {
      id: generatedId,
      sku: cleanSku,
      color: item.color,
      size: item.size,
      stock: item.stock,
    };
  });
}

function uniqueStrings(values: (string | null)[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const val of values) {
    if (val && !seen.has(val)) {
      seen.add(val);
      out.push(val);
    }
  }
  return out;
}

/** GET /api/admin/overview — Live KPIs, 14-day revenue trend, recent orders & low-stock alerts. */
export async function getAdminOverview(
  _req: Request,
  res: Response,
): Promise<void> {
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setUTCHours(0, 0, 0, 0);
  fourteenDaysAgo.setUTCDate(fourteenDaysAgo.getUTCDate() - 13);

  const [
    paidAgg,
    codAgg,
    totalOrders,
    pendingOrders,
    activeProducts,
    totalCustomers,
    recentOrders,
    activeProductDocs,
    dailyAgg,
  ] = await Promise.all([
    OrderModel.aggregate<{ revenue: number }>([
      { $match: { paymentStatus: "paid", orderStatus: { $ne: "Cancelled" } } },
      { $group: { _id: null, revenue: { $sum: "$totalAmount" } } },
    ]),
    OrderModel.aggregate<{ revenue: number }>([
      {
        $match: {
          paymentMethod: "COD",
          paymentStatus: "pending",
          orderStatus: { $ne: "Cancelled" },
        },
      },
      { $group: { _id: null, revenue: { $sum: "$totalAmount" } } },
    ]),
    OrderModel.countDocuments({}),
    OrderModel.countDocuments({
      orderStatus: { $in: ["Placed", "Confirmed", "Processing"] },
    }),
    ProductModel.countDocuments({ isActive: true }),
    UserModel.countDocuments({ role: "client" }),
    OrderModel.find({})
      .sort({ createdAt: -1 })
      .limit(6)
      .populate<{ user: { name: string; email: string } | null }>("user", "name email")
      .lean(),
    ProductModel.find(
      { isActive: true },
      { title: 1, slug: 1, sku: 1, thumbnail: 1, variants: 1 },
    ).lean(),
    OrderModel.aggregate<{ _id: string; revenue: number; orders: number }>([
      {
        $match: {
          createdAt: { $gte: fourteenDaysAgo },
          orderStatus: { $ne: "Cancelled" },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          revenue: { $sum: "$totalAmount" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const lowStockList: {
    productId: string;
    productTitle: string;
    slug: string;
    thumbnail: string;
    variantId: string;
    variantSku: string;
    color: string | null;
    size: string | null;
    stock: number;
  }[] = [];
  let lowStockVariants = 0;
  let outOfStockVariants = 0;

  for (const prod of activeProductDocs) {
    for (const v of prod.variants ?? []) {
      if (v.stock === 0) {
        outOfStockVariants += 1;
      } else if (v.stock <= 5) {
        lowStockVariants += 1;
      }
      if (v.stock <= 5) {
        lowStockList.push({
          productId: prod._id.toString(),
          productTitle: prod.title,
          slug: prod.slug,
          thumbnail: prod.thumbnail,
          variantId: v.id,
          variantSku: v.sku,
          color: v.color ?? null,
          size: v.size ?? null,
          stock: v.stock,
        });
      }
    }
  }

  lowStockList.sort((a, b) => a.stock - b.stock);

  const dailyMap = new Map(dailyAgg.map((entry) => [entry._id, entry]));
  const salesChart: { date: string; label: string; revenue: number; orders: number }[] = [];
  for (let i = 13; i >= 0; i -= 1) {
    const dt = new Date();
    dt.setUTCHours(0, 0, 0, 0);
    dt.setUTCDate(dt.getUTCDate() - i);
    const key = dt.toISOString().slice(0, 10);
    const label = dt.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    const hit = dailyMap.get(key);
    salesChart.push({
      date: key,
      label,
      revenue: hit?.revenue ?? 0,
      orders: hit?.orders ?? 0,
    });
  }

  res.status(200).json({
    kpis: {
      totalRevenue: paidAgg[0]?.revenue ?? 0,
      codPendingRevenue: codAgg[0]?.revenue ?? 0,
      totalOrders,
      pendingOrders,
      activeProducts,
      totalCustomers,
      lowStockVariants,
      outOfStockVariants,
    },
    salesChart,
    recentOrders: recentOrders.map((doc) => ({
      ...toOrderDTO(doc as unknown as Parameters<typeof toOrderDTO>[0]),
      customer: doc.user
        ? { name: doc.user.name, email: doc.user.email }
        : { name: doc.shippingAddress.fullName, email: "" },
    })),
    lowStockAlerts: lowStockList.slice(0, 6),
  });
}

/** GET /api/admin/products — All products (active & archived) with pagination & filters. */
export async function listAdminProducts(
  req: Request,
  res: Response,
): Promise<void> {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const gender = typeof req.query.gender === "string" ? req.query.gender.trim() : "";
  const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
  const status = typeof req.query.status === "string" ? req.query.status.trim() : "all";
  const page = Math.max(1, Number.parseInt(String(req.query.page ?? "1"), 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(String(req.query.limit ?? "15"), 10) || 15));

  const filter: Record<string, unknown> = {};
  if (gender === "men" || gender === "women" || gender === "unisex") {
    filter.gender = gender;
  }
  if (category === "clothing" || category === "footwear" || category === "accessories") {
    filter.category = category;
  }
  if (status === "active") {
    filter.isActive = true;
  } else if (status === "inactive") {
    filter.isActive = false;
  }
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ title: rx }, { brand: rx }, { sku: rx }, { subcategory: rx }];
  }

  const [docs, total] = await Promise.all([
    ProductModel.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    ProductModel.countDocuments(filter),
  ]);

  res.status(200).json({
    products: docs.map(toProductDTO),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}

/** GET /api/admin/products/:id — Fetch a single product (active or archived). */
export async function getAdminProduct(req: Request, res: Response): Promise<void> {
  const id = typeof req.params.id === "string" ? req.params.id.trim() : "";
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid product ID." });
    return;
  }
  const doc = await ProductModel.findById(id).lean();
  if (!doc) {
    res.status(404).json({ message: "Product not found." });
    return;
  }
  res.status(200).json({ product: toProductDTO(doc) });
}

/** POST /api/admin/products — Create a new product with variant inventory. */
export async function createAdminProduct(
  req: Request,
  res: Response,
): Promise<void> {
  const parsed = productPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid product data.",
    });
    return;
  }

  const data = parsed.data;
  const conflict = await ProductModel.findOne(
    { $or: [{ sku: data.sku }, { slug: data.slug }] },
    { sku: 1, slug: 1 },
  ).lean();

  if (conflict) {
    res.status(409).json({
      message:
        conflict.sku === data.sku
          ? `A product with SKU "${data.sku}" already exists.`
          : `A product with slug "${data.slug}" already exists.`,
    });
    return;
  }

  let variants;
  try {
    variants = normalizeVariants(data.sku, data.variants);
  } catch (err) {
    res.status(400).json({
      message: err instanceof Error ? err.message : "Invalid variants.",
    });
    return;
  }

  const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
  const colors = uniqueStrings(variants.map((v) => v.color));
  const sizes = uniqueStrings(variants.map((v) => v.size));

  const created = await ProductModel.create({
    sku: data.sku,
    slug: data.slug,
    title: data.title,
    description: data.description,
    brand: data.brand,
    gender: data.gender,
    category: data.category,
    subcategory: data.subcategory,
    price: data.price,
    currency: "INR",
    discountPercentage: data.discountPercentage,
    stock: totalStock,
    colors,
    sizes,
    variants,
    thumbnail: data.thumbnail,
    images: data.images,
    rating: 0,
    reviewCount: 0,
    isFeatured: data.isFeatured,
    isTrending: data.isTrending,
    isNewArrival: data.isNewArrival,
    isActive: data.isActive,
    isDemo: false,
  });

  res.status(201).json({
    message: "Product created successfully.",
    product: toProductDTO(created.toObject()),
  });
}

/** PATCH /api/admin/products/:id — Update product details & variants. */
export async function updateAdminProduct(
  req: Request,
  res: Response,
): Promise<void> {
  const id = typeof req.params.id === "string" ? req.params.id.trim() : "";
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid product ID." });
    return;
  }

  const parsed = productPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid product data.",
    });
    return;
  }

  const existing = await ProductModel.findById(id);
  if (!existing) {
    res.status(404).json({ message: "Product not found." });
    return;
  }

  const data = parsed.data;
  const conflict = await ProductModel.findOne(
    {
      _id: { $ne: existing._id },
      $or: [{ sku: data.sku }, { slug: data.slug }],
    },
    { sku: 1, slug: 1 },
  ).lean();

  if (conflict) {
    res.status(409).json({
      message:
        conflict.sku === data.sku
          ? `Another product already uses SKU "${data.sku}".`
          : `Another product already uses slug "${data.slug}".`,
    });
    return;
  }

  let variants;
  try {
    variants = normalizeVariants(data.sku, data.variants);
  } catch (err) {
    res.status(400).json({
      message: err instanceof Error ? err.message : "Invalid variants.",
    });
    return;
  }

  existing.sku = data.sku;
  existing.slug = data.slug;
  existing.title = data.title;
  existing.description = data.description;
  existing.brand = data.brand;
  existing.gender = data.gender;
  existing.category = data.category;
  existing.subcategory = data.subcategory;
  existing.price = data.price;
  existing.discountPercentage = data.discountPercentage;
  existing.thumbnail = data.thumbnail;
  existing.images = data.images;
  existing.variants = variants;
  existing.stock = variants.reduce((sum, v) => sum + v.stock, 0);
  existing.colors = uniqueStrings(variants.map((v) => v.color));
  existing.sizes = uniqueStrings(variants.map((v) => v.size));
  existing.isFeatured = data.isFeatured;
  existing.isTrending = data.isTrending;
  existing.isNewArrival = data.isNewArrival;
  existing.isActive = data.isActive;

  await existing.save();

  res.status(200).json({
    message: "Product updated successfully.",
    product: toProductDTO(existing.toObject()),
  });
}

/** PATCH /api/admin/products/:id/status — Quick archive / activate toggle. */
export async function toggleAdminProductStatus(
  req: Request,
  res: Response,
): Promise<void> {
  const id = typeof req.params.id === "string" ? req.params.id.trim() : "";
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid product ID." });
    return;
  }

  const parsed = z.object({ isActive: z.boolean() }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "isActive boolean is required." });
    return;
  }

  const updated = await ProductModel.findByIdAndUpdate(
    id,
    { $set: { isActive: parsed.data.isActive } },
    { returnDocument: "after" },
  ).lean();

  if (!updated) {
    res.status(404).json({ message: "Product not found." });
    return;
  }

  res.status(200).json({
    message: updated.isActive ? "Product activated." : "Product archived.",
    product: toProductDTO(updated),
  });
}

/** GET /api/admin/inventory/low-stock — Flat list of low/out-of-stock variants. */
export async function listLowStockVariants(
  req: Request,
  res: Response,
): Promise<void> {
  const thresholdRaw = Number.parseInt(String(req.query.threshold ?? "5"), 10);
  const threshold = Number.isNaN(thresholdRaw)
    ? 5
    : Math.max(0, Math.min(100, thresholdRaw));
  const search = typeof req.query.search === "string" ? req.query.search.trim().toLowerCase() : "";

  const products = await ProductModel.find(
    { isActive: true },
    { title: 1, brand: 1, sku: 1, slug: 1, thumbnail: 1, variants: 1 },
  ).lean();

  const variants: {
    productId: string;
    productTitle: string;
    brand: string;
    productSku: string;
    slug: string;
    thumbnail: string;
    variantId: string;
    variantSku: string;
    color: string | null;
    size: string | null;
    stock: number;
  }[] = [];

  for (const p of products) {
    for (const v of p.variants ?? []) {
      if (v.stock > threshold) continue;
      if (
        search &&
        !p.title.toLowerCase().includes(search) &&
        !v.sku.toLowerCase().includes(search) &&
        !(v.color ?? "").toLowerCase().includes(search)
      ) {
        continue;
      }
      variants.push({
        productId: p._id.toString(),
        productTitle: p.title,
        brand: p.brand,
        productSku: p.sku,
        slug: p.slug,
        thumbnail: p.thumbnail,
        variantId: v.id,
        variantSku: v.sku,
        color: v.color ?? null,
        size: v.size ?? null,
        stock: v.stock,
      });
    }
  }

  variants.sort((a, b) => a.stock - b.stock || a.productTitle.localeCompare(b.productTitle));
  res.status(200).json({ variants, threshold });
}

/** PATCH /api/admin/inventory/variant — Inline variant restock & total stock sync. */
export async function updateVariantStock(
  req: Request,
  res: Response,
): Promise<void> {
  const parsed = updateVariantStockSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid stock update.",
    });
    return;
  }

  const { productId, variantId, stock } = parsed.data;
  if (!mongoose.isValidObjectId(productId)) {
    res.status(400).json({ message: "Invalid product ID." });
    return;
  }

  const product = await ProductModel.findById(productId);
  if (!product) {
    res.status(404).json({ message: "Product not found." });
    return;
  }

  const target = product.variants.find((v) => v.id === variantId);
  if (!target) {
    res.status(404).json({ message: "Variant not found." });
    return;
  }

  target.stock = stock;
  product.stock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  await product.save();

  res.status(200).json({
    message: "Variant stock updated.",
    product: toProductDTO(product.toObject()),
  });
}

/** GET /api/admin/orders — Paginated, filterable order management table. */
export async function listAdminOrders(req: Request, res: Response): Promise<void> {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const status = typeof req.query.status === "string" ? req.query.status.trim() : "";
  const paymentMethod =
    typeof req.query.paymentMethod === "string"
      ? req.query.paymentMethod.trim()
      : "";
  const paymentStatus =
    typeof req.query.paymentStatus === "string"
      ? req.query.paymentStatus.trim()
      : "";
  const page = Math.max(1, Number.parseInt(String(req.query.page ?? "1"), 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(String(req.query.limit ?? "15"), 10) || 15));

  const filter: Record<string, unknown> = {};
  if (ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])) {
    filter.orderStatus = status;
  }
  if (PAYMENT_METHODS.includes(paymentMethod as (typeof PAYMENT_METHODS)[number])) {
    filter.paymentMethod = paymentMethod;
  }
  if (PAYMENT_STATUSES.includes(paymentStatus as (typeof PAYMENT_STATUSES)[number])) {
    filter.paymentStatus = paymentStatus;
  }
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { orderNumber: rx },
      { "shippingAddress.fullName": rx },
      { "shippingAddress.city": rx },
      { "shippingAddress.mobileNumber": rx },
    ];
  }

  const [docs, total] = await Promise.all([
    OrderModel.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate<{ user: { name: string; email: string } | null }>("user", "name email")
      .lean(),
    OrderModel.countDocuments(filter),
  ]);

  res.status(200).json({
    orders: docs.map((doc) => ({
      ...toOrderDTO(doc as unknown as Parameters<typeof toOrderDTO>[0]),
      customer: doc.user
        ? { name: doc.user.name, email: doc.user.email }
        : { name: doc.shippingAddress.fullName, email: "" },
    })),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}

/** GET /api/admin/orders/:id — Full order details + payment audit trail. */
export async function getAdminOrder(req: Request, res: Response): Promise<void> {
  const id = typeof req.params.id === "string" ? req.params.id.trim() : "";
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid order ID." });
    return;
  }

  const [doc, payments] = await Promise.all([
    OrderModel.findById(id)
      .populate<{ user: { name: string; email: string } | null }>("user", "name email")
      .lean(),
    PaymentModel.find({ order: id }).sort({ createdAt: -1 }).lean(),
  ]);

  if (!doc) {
    res.status(404).json({ message: "Order not found." });
    return;
  }

  res.status(200).json({
    order: {
      ...toOrderDTO(doc as unknown as Parameters<typeof toOrderDTO>[0]),
      customer: doc.user
        ? { name: doc.user.name, email: doc.user.email }
        : { name: doc.shippingAddress.fullName, email: "" },
    },
    payments: payments.map((p) => ({
      id: p._id.toString(),
      method: p.method,
      status: p.status,
      amount: p.amount,
      currency: p.currency,
      razorpayOrderId: p.razorpayOrderId,
      razorpayPaymentId: p.razorpayPaymentId,
      signatureVerified: p.signatureVerified,
      source: p.source,
      failureReason: p.failureReason,
      rawStatus: p.rawStatus,
      verifiedAt: p.verifiedAt ? p.verifiedAt.toISOString() : null,
      createdAt: p.createdAt.toISOString(),
    })),
  });
}

/** PATCH /api/admin/orders/:id/status — Safe order & payment status transition with audit trail. */
export async function updateAdminOrderStatus(
  req: Request,
  res: Response,
): Promise<void> {
  const id = typeof req.params.id === "string" ? req.params.id.trim() : "";
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid order ID." });
    return;
  }

  const parsed = updateOrderStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid status update.",
    });
    return;
  }

  const order = await OrderModel.findById(id);
  if (!order) {
    res.status(404).json({ message: "Order not found." });
    return;
  }

  const previousOrderStatus = order.orderStatus;
  const previousPaymentStatus = order.paymentStatus;
  const nextStatus = parsed.data.orderStatus;
  const requestedPaymentStatus = parsed.data.paymentStatus;

  // Prevent reopening cancelled orders after inventory has already been restored.
  if (previousOrderStatus === "Cancelled" && nextStatus !== "Cancelled") {
    res.status(409).json({
      message:
        "Cancelled orders cannot be reopened because reserved stock has already been restored.",
    });
    return;
  }

  // Handle cancellation cleanly: restore stock once and mark pending payments cancelled.
  if (nextStatus === "Cancelled" && previousOrderStatus !== "Cancelled") {
    order.orderStatus = "Cancelled";
    order.cancelledAt = new Date();
    order.cancellationReason =
      parsed.data.cancellationReason || "Cancelled by admin.";
    if (order.stockReserved && !order.stockReleased) {
      order.stockReleased = true;
      await restoreVariantStock(order.items);
    }
    if (
      requestedPaymentStatus === "refunded" ||
      requestedPaymentStatus === "failed"
    ) {
      order.paymentStatus = requestedPaymentStatus;
    } else if (previousPaymentStatus === "pending") {
      order.paymentStatus = "cancelled";
    }
  } else {
    order.orderStatus = nextStatus;

    if (
      requestedPaymentStatus &&
      requestedPaymentStatus !== previousPaymentStatus
    ) {
      order.paymentStatus = requestedPaymentStatus;
      if (requestedPaymentStatus === "paid" && !order.paidAt) {
        order.paidAt = new Date();
      }
    } else if (
      nextStatus === "Delivered" &&
      order.paymentMethod === "COD" &&
      order.paymentStatus === "pending"
    ) {
      // Automatically settle COD payment upon delivery when not manually overridden.
      order.paymentStatus = "paid";
      order.paidAt = order.paidAt ?? new Date();
    }
  }

  // Allow explicit payment status updates (e.g. paid -> refunded) even on cancelled orders.
  if (
    previousOrderStatus === "Cancelled" &&
    requestedPaymentStatus &&
    requestedPaymentStatus !== previousPaymentStatus
  ) {
    order.paymentStatus = requestedPaymentStatus;
    if (requestedPaymentStatus === "paid" && !order.paidAt) {
      order.paidAt = new Date();
    }
  }

  await order.save();

  // Keep the Payment audit trail in sync whenever paymentStatus changes.
  if (order.paymentStatus !== previousPaymentStatus) {
    await PaymentModel.create({
      order: order._id,
      orderNumber: order.orderNumber,
      user: order.user,
      method: order.paymentMethod,
      status: order.paymentStatus,
      amount: order.totalAmount,
      amountPaise: order.totalAmount * 100,
      currency: "INR",
      razorpayOrderId: order.razorpayOrderId,
      razorpayPaymentId: order.razorpayPaymentId,
      signatureVerified: false,
      source: "admin_update",
      failureReason:
        order.orderStatus === "Cancelled" ? order.cancellationReason : null,
      rawStatus: `admin_${previousPaymentStatus}_to_${order.paymentStatus}`,
      verifiedAt: order.paymentStatus === "paid" ? new Date() : null,
    });
  }

  const payments = await PaymentModel.find({ order: order._id })
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    message:
      order.paymentStatus !== previousPaymentStatus
        ? `Order set to "${order.orderStatus}" and payment marked "${order.paymentStatus}".`
        : `Order updated to "${order.orderStatus}".`,
    order: toOrderDTO(order.toObject()),
    payments: payments.map((p) => ({
      id: p._id.toString(),
      method: p.method,
      status: p.status,
      amount: p.amount,
      currency: p.currency,
      razorpayOrderId: p.razorpayOrderId,
      razorpayPaymentId: p.razorpayPaymentId,
      signatureVerified: p.signatureVerified,
      source: p.source,
      failureReason: p.failureReason,
      rawStatus: p.rawStatus,
      verifiedAt: p.verifiedAt ? p.verifiedAt.toISOString() : null,
      createdAt: p.createdAt.toISOString(),
    })),
  });
}

/** GET /api/admin/users — Paginated user directory with order counts & total spend. */
export async function listAdminUsers(req: Request, res: Response): Promise<void> {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const page = Math.max(1, Number.parseInt(String(req.query.page ?? "1"), 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(String(req.query.limit ?? "20"), 10) || 20));

  const filter: Record<string, unknown> = {};
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: rx }, { email: rx }];
  }

  const [docs, total] = await Promise.all([
    UserModel.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    UserModel.countDocuments(filter),
  ]);

  const userIds = docs.map((d) => d._id);
  const orderStats = await OrderModel.aggregate<{
    _id: mongoose.Types.ObjectId;
    orderCount: number;
    totalSpent: number;
  }>([
    { $match: { user: { $in: userIds }, orderStatus: { $ne: "Cancelled" } } },
    {
      $group: {
        _id: "$user",
        orderCount: { $sum: 1 },
        totalSpent: { $sum: "$totalAmount" },
      },
    },
  ]);

  const statsMap = new Map(orderStats.map((s) => [s._id.toString(), s]));

  res.status(200).json({
    users: docs.map((doc) => {
      const pub = toPublicUser({
        id: doc._id.toString(),
        name: doc.name,
        email: doc.email,
        passwordHash: doc.passwordHash,
        role: doc.role,
        isVerified: doc.isVerified,
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
      });
      const stat = statsMap.get(pub.id);
      return {
        ...pub,
        orderCount: stat?.orderCount ?? 0,
        totalSpent: stat?.totalSpent ?? 0,
      };
    }),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}

/** GET /api/admin/payments — Read-only payment audit log. */
export async function listAdminPayments(
  req: Request,
  res: Response,
): Promise<void> {
  const method = typeof req.query.method === "string" ? req.query.method.trim() : "";
  const status = typeof req.query.status === "string" ? req.query.status.trim() : "";
  const page = Math.max(1, Number.parseInt(String(req.query.page ?? "1"), 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(String(req.query.limit ?? "20"), 10) || 20));

  const filter: Record<string, unknown> = {};
  if (PAYMENT_METHODS.includes(method as (typeof PAYMENT_METHODS)[number])) {
    filter.method = method;
  }
  if (PAYMENT_STATUSES.includes(status as (typeof PAYMENT_STATUSES)[number])) {
    filter.status = status;
  }

  const [docs, total] = await Promise.all([
    PaymentModel.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate<{ user: { name: string; email: string } | null }>("user", "name email")
      .lean(),
    PaymentModel.countDocuments(filter),
  ]);

  res.status(200).json({
    payments: docs.map((p) => ({
      id: p._id.toString(),
      orderId: p.order.toString(),
      orderNumber: p.orderNumber,
      customer: p.user ? { name: p.user.name, email: p.user.email } : { name: "—", email: "" },
      method: p.method,
      status: p.status,
      amount: p.amount,
      currency: p.currency,
      razorpayOrderId: p.razorpayOrderId,
      razorpayPaymentId: p.razorpayPaymentId,
      signatureVerified: p.signatureVerified,
      source: p.source,
      failureReason: p.failureReason,
      rawStatus: p.rawStatus,
      verifiedAt: p.verifiedAt ? p.verifiedAt.toISOString() : null,
      createdAt: p.createdAt.toISOString(),
    })),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}

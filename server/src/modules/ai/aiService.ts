import mongoose from "mongoose";
import { ENV, ORDER_PRICING } from "../../config/env.js";
import { OrderModel } from "../../models/Order.js";
import { ProductModel, toProductDTO } from "../../models/Product.js";
import type {
  ProductCategory,
  ProductDTO,
  ProductGender,
  ProductSubcategory,
} from "../../types/product.types.js";
import { computeSalePrice } from "../../types/product.types.js";

export interface AiChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AiChatRequest {
  message: string;
  history: AiChatMessage[];
  currentProductSlug?: string;
  userId?: string | null;
}

export interface AiChatResponse {
  reply: string;
  products: ProductDTO[];
  quickReplies: string[];
  mode: "gemini" | "fallback";
  requiresLogin?: boolean;
}

interface ParsedIntent {
  intent:
    | "product_search"
    | "product_qa"
    | "order_lookup"
    | "policy_qa"
    | "general_chat";
  gender: ProductGender | null;
  category: ProductCategory | null;
  subcategory: ProductSubcategory | null;
  maxPrice: number | null;
  minPrice: number | null;
  color: string | null;
  size: string | null;
  keyword: string | null;
  sort: "price_asc" | "price_desc" | "rating" | "newest" | null;
  onSale: boolean | null;
}

const KNOWN_SUBCATEGORIES: readonly ProductSubcategory[] = [
  "shirts",
  "t-shirts",
  "trousers",
  "jeans",
  "shoes",
  "watches",
  "sunglasses",
  "dresses",
  "tops",
  "bags",
];

const KNOWN_COLORS = [
  "black",
  "white",
  "blue",
  "navy",
  "red",
  "green",
  "olive",
  "brown",
  "beige",
  "ivory",
  "grey",
  "gray",
  "pink",
  "yellow",
  "gold",
  "silver",
  "tan",
  "maroon",
  "cream",
];

const KNOWN_SIZES = ["xs", "xl", "xxl", "s", "m", "l", "one size", "7", "8", "9", "10", "11"];

const STORE_POLICIES = `
ShopSmart Store Policies:
- Currency: INR (₹)
- Delivery fee: ₹${ORDER_PRICING.deliveryFee} for orders below ₹${ORDER_PRICING.freeDeliveryThreshold}; FREE delivery for orders of ₹${ORDER_PRICING.freeDeliveryThreshold} or above (after product discounts).
- Payment methods: Cash on Delivery (COD) and Razorpay Online Payment (currently running in Test Mode — no real funds are charged).
- Order cancellation: Unpaid or COD orders in "Placed" or "Confirmed" status can be cancelled from the Order Details page, restoring stock immediately. Paid online orders need support assistance for refunds.
- Inventory: Variant-based stock (colour + size). Out-of-stock sizes are disabled automatically.
- Accounts: Users can save addresses, wishlist items, and shopping bag items persistently across refreshes and devices.
`.trim();

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Deterministic local intent parser used as instant fallback when Gemini is unavailable/rate-limited. */
function parseIntentLocally(
  message: string,
  hasCurrentProduct: boolean,
): ParsedIntent {
  const lower = message.toLowerCase();

  const intent: ParsedIntent["intent"] =
    /\b(my order|where is my|order status|track order|last order|latest order|recent order)\b/.test(
      lower,
    )
      ? "order_lookup"
      : /\b(delivery|shipping|cod|cash on delivery|razorpay|payment|cancel|refund|return policy|free delivery|privacy|terms)\b/.test(
            lower,
          ) && !/\b(shirt|dress|shoe|watch|bag|top|jeans|trouser|sunglass|show|find|suggest)\b/.test(lower)
        ? hasCurrentProduct && /\b(this|it|delivery for this)\b/.test(lower)
          ? "product_qa"
          : "policy_qa"
        : hasCurrentProduct &&
            /\b(this|size|colour|color|stock|available|discount|material|sku|price|cost|fit|buy)\b/.test(
              lower,
            )
          ? "product_qa"
          : /\b(shirt|t-shirt|tshirt|tee|trouser|pant|jean|shoe|sneaker|loafer|watch|sunglass|dress|top|bag|handbag|tote|find|show|suggest|recommend|under|below|cheap|budget|sale|discount|outfit|men|women|best|top rated|new arrival)\b/.test(
                lower,
              )
            ? "product_search"
            : hasCurrentProduct
              ? "product_qa"
              : "general_chat";

  let gender: ProductGender | null = null;
  if (/\b(women|woman|womens|ladies|female|girl)\b/.test(lower)) {
    gender = "women";
  } else if (/\b(men|man|mens|male|guy|boy)\b/.test(lower)) {
    gender = "men";
  }

  let subcategory: ProductSubcategory | null = null;
  if (/\b(t-shirt|tshirt|t shirt|tee|tees)\b/.test(lower)) subcategory = "t-shirts";
  else if (/\b(shirt|shirts)\b/.test(lower)) subcategory = "shirts";
  else if (/\b(trouser|trousers|pant|pants|chino)\b/.test(lower)) subcategory = "trousers";
  else if (/\b(jean|jeans|denim)\b/.test(lower)) subcategory = "jeans";
  else if (/\b(shoe|shoes|sneaker|sneakers|loafer|loafers|footwear)\b/.test(lower)) subcategory = "shoes";
  else if (/\b(watch|watches)\b/.test(lower)) subcategory = "watches";
  else if (/\b(sunglass|sunglasses|shades|eyewear)\b/.test(lower)) subcategory = "sunglasses";
  else if (/\b(dress|dresses|gown)\b/.test(lower)) subcategory = "dresses";
  else if (/\b(top|tops|blouse)\b/.test(lower)) subcategory = "tops";
  else if (/\b(bag|bags|tote|handbag|purse)\b/.test(lower)) subcategory = "bags";

  let category: ProductCategory | null = null;
  if (subcategory) {
    if (subcategory === "shoes") category = "footwear";
    else if (["watches", "sunglasses", "bags"].includes(subcategory)) category = "accessories";
    else category = "clothing";
  } else if (/\b(footwear)\b/.test(lower)) {
    category = "footwear";
  } else if (/\b(accessories|accessory)\b/.test(lower)) {
    category = "accessories";
  } else if (/\b(clothing|clothes|apparel|wear|outfit)\b/.test(lower)) {
    category = "clothing";
  }

  const maxMatch = lower.match(/(?:under|below|less than|within|max|<=|up to)\s*(?:₹|rs\.?|inr)?\s*(\d{3,6})/);
  const minMatch = lower.match(/(?:above|over|more than|min|>=|from)\s*(?:₹|rs\.?|inr)?\s*(\d{3,6})/);

  const color = KNOWN_COLORS.find((c) => new RegExp(`\\b${c}\\b`).test(lower)) ?? null;

  let size: string | null = null;
  const explicitSize = lower.match(/\bsize\s+(xxl|xl|xs|one size|s|m|l|\d{1,2})\b/);
  if (explicitSize?.[1]) {
    size = explicitSize[1].toUpperCase();
  } else {
    const tokenSize = KNOWN_SIZES.find((s) =>
      s.length >= 2 && new RegExp(`\\b${escapeRegex(s)}\\b`).test(lower),
    );
    if (tokenSize) size = tokenSize.toUpperCase();
  }

  const onSale = /\b(sale|discount|offer|deal|off)\b/.test(lower) ? true : null;

  let sort: ParsedIntent["sort"] = null;
  if (/\b(cheap|lowest|budget|affordable|low to high)\b/.test(lower)) sort = "price_asc";
  else if (/\b(expensive|premium|high to low|luxury)\b/.test(lower)) sort = "price_desc";
  else if (/\b(best|top rated|popular|highest rated)\b/.test(lower)) sort = "rating";
  else if (/\b(new|latest|fresh)\b/.test(lower)) sort = "newest";

  return {
    intent,
    gender,
    category,
    subcategory,
    maxPrice: maxMatch?.[1] ? Number.parseInt(maxMatch[1], 10) : null,
    minPrice: minMatch?.[1] ? Number.parseInt(minMatch[1], 10) : null,
    color,
    size,
    keyword: null,
    sort,
    onSale,
  };
}

const FALLBACK_GEMINI_MODEL = "gemini-3.5-flash-lite";
// Remember any deprecated model 404 in memory so subsequent requests never repeat the wasted hop.
let activeGeminiModel: string | null = null;

/** Calls the official Google Gemini REST API using the server-side API key header. */
async function callGemini(params: {
  systemInstruction: string;
  contents: { role: "user" | "model"; parts: { text: string }[] }[];
  jsonMode?: boolean;
  temperature?: number;
  maxOutputTokens?: number;
}): Promise<string | null> {
  if (!ENV.gemini.apiKey) {
    return null;
  }

  const primaryModel = activeGeminiModel ?? ENV.gemini.model;
  const candidateModels =
    primaryModel === FALLBACK_GEMINI_MODEL
      ? [primaryModel]
      : [primaryModel, FALLBACK_GEMINI_MODEL];

  for (const model of candidateModels) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model,
    )}:generateContent`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": ENV.gemini.apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: params.systemInstruction }],
          },
          contents: params.contents,
          generationConfig: {
            temperature: params.temperature ?? 0.35,
            maxOutputTokens: params.maxOutputTokens ?? 260,
            ...(params.jsonMode ? { responseMimeType: "application/json" } : {}),
          },
        }),
        signal: controller.signal,
      });

      if (response.status === 404 && model !== FALLBACK_GEMINI_MODEL) {
        activeGeminiModel = FALLBACK_GEMINI_MODEL;
        if (!ENV.isProduction) {
          console.warn(
            `[ShopSmart AI] Model "${model}" returned 404; switched to "${FALLBACK_GEMINI_MODEL}" for this session.`,
          );
        }
        continue;
      }

      if (!response.ok) {
        if (!ENV.isProduction) {
          console.warn(`[ShopSmart AI] Gemini (${model}) HTTP ${response.status}`);
        }
        return null;
      }

      activeGeminiModel = model;
      const payload = (await response.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      return payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
    } catch (err) {
      if (!ENV.isProduction) {
        console.warn(
          "[ShopSmart AI] Gemini request failed:",
          err instanceof Error ? err.message : "Unknown error",
        );
      }
      return null;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return null;
}

async function extractIntentFast(
  message: string,
  history: AiChatMessage[],
  hasCurrentProduct: boolean,
): Promise<{ parsed: ParsedIntent; usedGemini: boolean }> {
  // Fast path (<1ms): handle clear shopping, product, order, and policy queries locally
  // so we only make ONE Gemini call per message instead of two sequential round-trips.
  const local = parseIntentLocally(message, hasCurrentProduct);
  const isClearLocal =
    local.intent === "order_lookup" ||
    local.intent === "policy_qa" ||
    local.intent === "product_qa" ||
    (local.intent === "product_search" &&
      Boolean(
        local.subcategory ||
          local.category ||
          local.maxPrice !== null ||
          local.minPrice !== null ||
          local.onSale,
      ));

  if (isClearLocal) {
    return { parsed: local, usedGemini: false };
  }

  const systemInstruction = `
You are an intent and search-filter extractor for ShopSmart (an Indian fashion e-commerce store).
Return ONLY valid JSON with these exact keys:
{
  "intent": "product_search" | "product_qa" | "order_lookup" | "policy_qa" | "general_chat",
  "gender": "men" | "women" | "unisex" | null,
  "category": "clothing" | "footwear" | "accessories" | null,
  "subcategory": "shirts" | "t-shirts" | "trousers" | "jeans" | "shoes" | "watches" | "sunglasses" | "dresses" | "tops" | "bags" | null,
  "maxPrice": number | null,
  "minPrice": number | null,
  "color": string | null,
  "size": string | null,
  "keyword": string | null,
  "sort": "price_asc" | "price_desc" | "rating" | "newest" | null,
  "onSale": boolean | null
}
Rules:
- User currently viewing a product page: ${hasCurrentProduct ? "YES" : "NO"}.
- If user asks about "this product", "this shirt", "is size M available", "available colours", etc. while on a product page, set intent="product_qa".
- If user asks about their order status/tracking, set intent="order_lookup".
- If user asks about delivery fee, COD, Razorpay, cancellation, privacy, terms, set intent="policy_qa".
- If user asks to find, suggest, recommend, or compare products/outfits, set intent="product_search".
- Keep keyword short (1-2 words) or null if category/subcategory already covers it.
`.trim();

  const contents = [
    ...history.slice(-4).map((m) => ({
      role: (m.role === "assistant" ? "model" : "user") as "user" | "model",
      parts: [{ text: m.content.slice(0, 400) }],
    })),
    { role: "user" as const, parts: [{ text: message }] },
  ];

  const raw = await callGemini({
    systemInstruction,
    contents,
    jsonMode: true,
    temperature: 0.1,
  });

  if (!raw) {
    return {
      parsed: parseIntentLocally(message, hasCurrentProduct),
      usedGemini: false,
    };
  }

  try {
    const obj = JSON.parse(raw) as Partial<ParsedIntent>;
    const validIntent = [
      "product_search",
      "product_qa",
      "order_lookup",
      "policy_qa",
      "general_chat",
    ].includes(String(obj.intent))
      ? (obj.intent as ParsedIntent["intent"])
      : "general_chat";

    const validSub =
      obj.subcategory && KNOWN_SUBCATEGORIES.includes(obj.subcategory)
        ? obj.subcategory
        : null;

    return {
      parsed: {
        intent: validIntent,
        gender:
          obj.gender === "men" || obj.gender === "women" || obj.gender === "unisex"
            ? obj.gender
            : null,
        category:
          obj.category === "clothing" ||
          obj.category === "footwear" ||
          obj.category === "accessories"
            ? obj.category
            : null,
        subcategory: validSub,
        maxPrice:
          typeof obj.maxPrice === "number" && obj.maxPrice > 0 ? obj.maxPrice : null,
        minPrice:
          typeof obj.minPrice === "number" && obj.minPrice >= 0 ? obj.minPrice : null,
        color: typeof obj.color === "string" && obj.color.trim() ? obj.color.trim() : null,
        size: typeof obj.size === "string" && obj.size.trim() ? obj.size.trim() : null,
        keyword:
          typeof obj.keyword === "string" && obj.keyword.trim() ? obj.keyword.trim() : null,
        sort:
          obj.sort === "price_asc" ||
          obj.sort === "price_desc" ||
          obj.sort === "rating" ||
          obj.sort === "newest"
            ? obj.sort
            : null,
        onSale: typeof obj.onSale === "boolean" ? obj.onSale : null,
      },
      usedGemini: true,
    };
  } catch {
    return {
      parsed: parseIntentLocally(message, hasCurrentProduct),
      usedGemini: false,
    };
  }
}

async function searchCatalog(parsed: ParsedIntent): Promise<ProductDTO[]> {
  const filter: Record<string, unknown> = { isActive: true };

  if (parsed.gender === "men" || parsed.gender === "women") {
    filter.gender = { $in: [parsed.gender, "unisex"] };
  }
  if (parsed.category) filter.category = parsed.category;
  if (parsed.subcategory) filter.subcategory = parsed.subcategory;
  if (parsed.onSale) filter.discountPercentage = { $gt: 0 };

  if (parsed.keyword) {
    const rx = new RegExp(escapeRegex(parsed.keyword), "i");
    filter.$or = [{ title: rx }, { brand: rx }, { description: rx }];
  }

  let docs = await ProductModel.find(filter)
    .sort(
      parsed.sort === "rating"
        ? { rating: -1 }
        : parsed.sort === "newest"
          ? { createdAt: -1 }
          : { rating: -1, createdAt: -1 },
    )
    .limit(40)
    .lean();

  // Apply exact live sale-price and in-stock variant filtering in memory.
  if (parsed.maxPrice !== null) {
    docs = docs.filter(
      (d) => computeSalePrice(d.price, d.discountPercentage) <= parsed.maxPrice!,
    );
  }
  if (parsed.minPrice !== null) {
    docs = docs.filter(
      (d) => computeSalePrice(d.price, d.discountPercentage) >= parsed.minPrice!,
    );
  }
  if (parsed.color) {
    const targetColor = parsed.color.toLowerCase();
    docs = docs.filter((d) =>
      (d.variants ?? []).some(
        (v) =>
          v.stock > 0 &&
          (v.color ?? "").toLowerCase().includes(targetColor),
      ),
    );
  }
  if (parsed.size) {
    const targetSize = parsed.size.toLowerCase();
    docs = docs.filter((d) =>
      (d.variants ?? []).some(
        (v) =>
          v.stock > 0 &&
          (v.size ?? "").toLowerCase() === targetSize,
      ),
    );
  }

  if (parsed.sort === "price_asc") {
    docs.sort(
      (a, b) =>
        computeSalePrice(a.price, a.discountPercentage) -
        computeSalePrice(b.price, b.discountPercentage),
    );
  } else if (parsed.sort === "price_desc") {
    docs.sort(
      (a, b) =>
        computeSalePrice(b.price, b.discountPercentage) -
        computeSalePrice(a.price, a.discountPercentage),
    );
  }

  return docs.slice(0, 5).map(toProductDTO);
}

/** Main entrypoint for ShopSmart AI (Rufus-style) chat endpoint. */
export async function handleAiChat(req: AiChatRequest): Promise<AiChatResponse> {
  const hasCurrentProduct = Boolean(req.currentProductSlug?.trim());
  const { parsed } = await extractIntentFast(
    req.message,
    req.history,
    hasCurrentProduct,
  );

  let contextLines: string[] = [STORE_POLICIES];
  let matchedProducts: ProductDTO[] = [];
  let requiresLogin = false;
  let quickReplies: string[] = [
    "Men's shirts under ₹1,500",
    "Women's dresses on sale",
    "Delivery charges?",
  ];

  if (parsed.intent === "product_qa" && req.currentProductSlug) {
    const doc = await ProductModel.findOne({
      slug: req.currentProductSlug.toLowerCase(),
      isActive: true,
    }).lean();

    if (doc) {
      const dto = toProductDTO(doc);
      const variantSummary = dto.variants
        .map(
          (v) =>
            `${[v.color, v.size].filter(Boolean).join(" / ") || "Default"}: ${v.stock > 0 ? `${v.stock} in stock` : "OUT OF STOCK"}`,
        )
        .join("; ");

      contextLines.push(
        `Current Product Being Viewed:\nTitle: ${dto.title}\nBrand: ${dto.brand}\nPrice: ${formatInr(dto.salePrice)} (list ${formatInr(dto.price)}, discount ${dto.discountPercentage}%)\nDescription: ${dto.description}\nFree Delivery Eligible: ${dto.salePrice >= ORDER_PRICING.freeDeliveryThreshold ? "YES" : `NO (add ${formatInr(ORDER_PRICING.freeDeliveryThreshold - dto.salePrice)} more)`}\nVariants: ${variantSummary}`,
      );
      matchedProducts = [dto];
      quickReplies = [
        "What sizes are in stock?",
        "Does this have free delivery?",
        "Suggest similar items",
      ];
    }
  } else if (parsed.intent === "order_lookup") {
    if (!req.userId || !mongoose.isValidObjectId(req.userId)) {
      requiresLogin = true;
      contextLines.push(
        "The user is NOT currently logged in. Politely tell them to sign in to check their order status and tracking.",
      );
      quickReplies = ["Delivery charges?", "Payment methods", "New arrivals"];
    } else {
      const orders = await OrderModel.find({ user: req.userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean();
      if (orders.length === 0) {
        contextLines.push("This logged-in customer has placed 0 orders so far.");
      } else {
        const orderLines = orders
          .map(
            (o) =>
              `- ${o.orderNumber} | Status: ${o.orderStatus} | Payment: ${o.paymentMethod} (${o.paymentStatus}) | Total: ${formatInr(o.totalAmount)} | Items: ${o.items.map((i) => `${i.title} x${i.quantity}`).join(", ")}`,
          )
          .join("\n");
        contextLines.push(`Customer's Recent Orders:\n${orderLines}`);
      }
      quickReplies = ["Can I cancel an order?", "Show men's shoes", "Women's bags"];
    }
  } else if (parsed.intent === "product_search") {
    matchedProducts = await searchCatalog(parsed);
    if (matchedProducts.length > 0) {
      const prodLines = matchedProducts
        .map((p) => {
          const inStockSizes = Array.from(
            new Set(p.variants.filter((v) => v.stock > 0 && v.size).map((v) => v.size)),
          ).join(", ");
          return `- ${p.title} by ${p.brand} | ${formatInr(p.salePrice)}${p.discountPercentage > 0 ? ` (${p.discountPercentage}% off)` : ""} | Total stock: ${p.stock} | In-stock sizes: ${inStockSizes || "Standard"}`;
        })
        .join("\n");
      contextLines.push(`Real Matching Products from Database:\n${prodLines}`);
    } else {
      contextLines.push(
        "No active products matched those exact filters. Politely suggest broadening the price, colour, size, or category.",
      );
    }
    quickReplies = [
      "Anything under ₹1,000?",
      "Best-rated picks",
      "Delivery charges?",
    ];
  }

  const systemInstruction = `
You are **ShopSmart AI**, a helpful, concise fashion shopping assistant inside the ShopSmart e-commerce store (similar to Amazon Rufus).
STRICT RULES:
- Use ONLY the facts, prices, discounts, stock numbers, order details, and store policies provided in the CONTEXT below.
- NEVER invent products, prices, delivery timelines, or order statuses that are not in the CONTEXT.
- Keep replies concise, friendly, and easy to scan (2 to 4 short sentences or up to 3 brief bullet points).
- Mention prices in INR (₹).
- If matching products are included, briefly highlight why they fit — the UI already displays clickable product cards right beneath your message.
- Never ask for passwords, OTPs, or card numbers.

CONTEXT:
${contextLines.join("\n\n")}
`.trim();

  const contents = [
    ...req.history.slice(-6).map((m) => ({
      role: (m.role === "assistant" ? "model" : "user") as "user" | "model",
      parts: [{ text: m.content.slice(0, 500) }],
    })),
    { role: "user" as const, parts: [{ text: req.message }] },
  ];

  const geminiReply = await callGemini({
    systemInstruction,
    contents,
    temperature: 0.35,
  });

  if (geminiReply) {
    return {
      reply: geminiReply,
      products: matchedProducts,
      quickReplies,
      mode: "gemini",
      requiresLogin,
    };
  }

  // Graceful local fallback when Gemini quota is exhausted or temporarily unavailable.
  let fallbackReply =
    "Here's what I can help you with right now — ask me to find products by price, colour, or size, check store policies, or view your latest order status.";

  if (parsed.intent === "order_lookup") {
    fallbackReply = requiresLogin
      ? "Please sign in to your ShopSmart account so I can securely check your latest order status."
      : contextLines.length > 1
        ? contextLines[1]!.replace("Customer's Recent Orders:\n", "Here are your recent orders:\n")
        : "You haven't placed any orders yet.";
  } else if (parsed.intent === "policy_qa") {
    fallbackReply =
      "Orders below ₹999 carry a ₹49 delivery fee, and orders of ₹999 or above qualify for FREE delivery. We support Cash on Delivery and Razorpay Online Payment (Test Mode). Unpaid or COD orders in Placed/Confirmed status can be cancelled directly from your Order Details page.";
  } else if (parsed.intent === "product_qa" && matchedProducts[0]) {
    const p = matchedProducts[0];
    const inStock = p.variants
      .filter((v) => v.stock > 0)
      .map((v) => `${[v.color, v.size].filter(Boolean).join(" / ") || "Default"} (${v.stock})`)
      .join(", ");
    fallbackReply = `${p.title} is ${formatInr(p.salePrice)}${p.discountPercentage > 0 ? ` (${Math.round(p.discountPercentage)}% off)` : ""}. ${inStock ? `Currently in stock: ${inStock}.` : "Currently out of stock."}`;
  } else if (parsed.intent === "product_search") {
    fallbackReply =
      matchedProducts.length > 0
        ? `I found ${matchedProducts.length} matching item${matchedProducts.length === 1 ? "" : "s"} in stock right now — tap any card below to explore sizes and details.`
        : "I couldn't find an exact match for those filters. Try broadening your price range, colour, or size!";
  }

  return {
    reply: fallbackReply,
    products: matchedProducts,
    quickReplies,
    mode: "fallback",
    requiresLogin,
  };
}

import path from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import type { Application, NextFunction, Request, Response } from "express";
import { ENV } from "./config/env.js";
import { handleRazorpayWebhook } from "./controller/paymentWebhookController.js";
import addressRouter from "./routes/addressRoutes.js";
import adminRouter from "./routes/adminRoutes.js";
import aiRouter from "./routes/aiRoutes.js";
import authRouter from "./routes/authRoutes.js";
import cartRouter from "./routes/cartRoutes.js";
import orderRouter from "./routes/orderRoutes.js";
import productRouter from "./routes/productRoutes.js";
import userRouter from "./routes/userRoutes.js";
import wishlistRouter from "./routes/wishlistRoutes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SEED_UPLOADS_DIR = path.resolve(__dirname, "../uploads/shopsmart-seed");

const app: Application = express();

app.use(
  cors({
    origin: ENV.allowedOrigins,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "X-Auth-Portal"],
  }),
);

// Raw body parser MUST be mounted BEFORE express.json() for Razorpay HMAC verification.
app.post(
  "/api/payments/razorpay/webhook",
  express.raw({ type: "application/json" }),
  handleRazorpayWebhook,
);

app.use(express.json());
app.use(cookieParser());

// Serve ONLY the product seed WebP images directory — never expose other server files.
app.use(
  "/uploads/shopsmart-seed",
  express.static(SEED_UPLOADS_DIR, {
    dotfiles: "deny",
    index: false,
    maxAge: "7d",
  }),
);

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/addresses", addressRouter);
app.use("/api/admin", adminRouter);
app.use("/api/ai", aiRouter);
app.use("/api/auth", authRouter);
app.use("/api/cart", cartRouter);
app.use("/api/orders", orderRouter);
app.use("/api/products", productRouter);
app.use("/api/users", userRouter);
app.use("/api/wishlist", wishlistRouter);

// Consistent JSON error handler so malformed JSON or unexpected errors never return raw HTML.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (
    typeof err === "object" &&
    err !== null &&
    "type" in err &&
    (err as { type?: string }).type === "entity.parse.failed"
  ) {
    res.status(400).json({ message: "Malformed JSON request body." });
    return;
  }

  console.error("[ShopSmart] Unhandled server error:", err);
  if (!res.headersSent) {
    res.status(500).json({
      message:
        ENV.isProduction
          ? "Internal server error. Please try again."
          : err instanceof Error
            ? err.message
            : "Internal server error.",
    });
  }
});

export default app;

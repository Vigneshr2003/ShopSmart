import path from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import type { Application } from "express";
import { ENV } from "./config/env.js";
import authRouter from "./routes/authRoutes.js";
import cartRouter from "./routes/cartRoutes.js";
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
  }),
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

app.use("/api/auth", authRouter);
app.use("/api/cart", cartRouter);
app.use("/api/products", productRouter);
app.use("/api/users", userRouter);
app.use("/api/wishlist", wishlistRouter);

export default app;

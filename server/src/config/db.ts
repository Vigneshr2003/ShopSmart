import mongoose from "mongoose";
import { ENV } from "./env.js";

/**
 * Connects to MongoDB via Mongoose using MONGO_URI from server/.env.
 */
export async function connectDB(): Promise<void> {
  if (!ENV.mongoUri) {
    throw new Error(
      "MONGO_URI is not set. Add your MongoDB connection string to server/.env.",
    );
  }

  mongoose.set("strictQuery", true);

  await mongoose.connect(ENV.mongoUri);
  console.log("[ShopSmart] Connected to MongoDB");
}

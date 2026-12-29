import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { ENV } from "../src/config/env.js";
import { UserModel } from "../src/models/User.js";

const BCRYPT_ROUNDS = 10;
const shouldPromote = process.argv.includes("--promote");
const shouldResetPassword = process.argv.includes("--reset-password");

/**
 * One-time CLI script to create, promote, or reset the password of an Admin account.
 * Credentials are read from environment variables — never hardcoded.
 *
 * PowerShell examples:
 *   $env:ADMIN_NAME="ShopSmart Admin"
 *   $env:ADMIN_EMAIL="admin@shopsmart.com"
 *   $env:ADMIN_PASSWORD="StrongPassword123!"
 *   npm run create:admin
 *
 * Reset password for an existing admin:
 *   $env:ADMIN_EMAIL="admin@shopsmart.com"
 *   $env:ADMIN_PASSWORD="NewStrongPassword123!"
 *   npm run create:admin -- --reset-password
 */
async function main(): Promise<void> {
  const name = process.env.ADMIN_NAME?.trim() || "ShopSmart Admin";
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase() || "";
  const password = process.env.ADMIN_PASSWORD || "";

  if (!ENV.mongoUri) {
    throw new Error("MONGO_URI is not set in server/.env.");
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Set a valid ADMIN_EMAIL environment variable before running.");
  }
  if (password.length < 8) {
    throw new Error("Set ADMIN_PASSWORD with at least 8 characters before running.");
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(ENV.mongoUri);

  try {
    console.log(`[ShopSmart Admin] Target DB: "${mongoose.connection.name}"`);
    const existing = await UserModel.findOne({ email });

    if (existing) {
      if (existing.role === "admin") {
        if (!shouldResetPassword) {
          console.log(
            `[ShopSmart Admin] "${email}" is already an admin. Pass --reset-password to change its password.`,
          );
          return;
        }
        existing.passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
        await existing.save();
        console.log(`[ShopSmart Admin] Password updated for admin "${email}".`);
        return;
      }
      if (!shouldPromote) {
        throw new Error(
          `Account "${email}" already exists with role "${existing.role}". Pass --promote to upgrade it to admin.`,
        );
      }
      existing.role = "admin";
      existing.isVerified = true;
      if (shouldResetPassword) {
        existing.passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
      }
      await existing.save();
      console.log(`[ShopSmart Admin] Promoted "${email}" to role "admin".`);
      return;
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    await UserModel.create({
      name,
      email,
      passwordHash,
      role: "admin",
      isVerified: true,
    });

    console.log(`[ShopSmart Admin] Created admin account for "${email}".`);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error("[ShopSmart Admin] Failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});

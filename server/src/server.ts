import app from "./app.js";
import { connectDB } from "./config/db.js";
import { ENV, getMissingBrevoKeys } from "./config/env.js";

async function startServer(): Promise<void> {
  await connectDB();

  const missingBrevo = getMissingBrevoKeys();
  if (missingBrevo.length > 0) {
    console.warn(
      `[ShopSmart] Brevo SMTP not yet configured. Missing env keys: ${missingBrevo.join(", ")}`,
    );
  }

  app.listen(ENV.port, (): void => {
    console.log(`Server running on http://localhost:${ENV.port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("[ShopSmart] Failed to start server:", error);
  process.exit(1);
});

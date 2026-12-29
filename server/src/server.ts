import app from "./app.js";
import { connectDB } from "./config/db.js";
import {
  ENV,
  RESERVATION_POLICY,
  getMissingBrevoKeys,
  getRazorpayConfigStatus,
} from "./config/env.js";
import { sweepExpiredReservations } from "./modules/orders/orderService.js";

async function startServer(): Promise<void> {
  await connectDB();

  const missingBrevo = getMissingBrevoKeys();
  if (missingBrevo.length > 0) {
    console.warn(
      `[ShopSmart] Brevo SMTP not yet configured. Missing env keys: ${missingBrevo.join(", ")}`,
    );
  }

  const razorpayStatus = getRazorpayConfigStatus();
  if (razorpayStatus.enabled) {
    console.log("[ShopSmart] Razorpay Test Mode enabled.");
  } else {
    console.warn(`[ShopSmart] Razorpay disabled: ${razorpayStatus.reason}`);
  }

  // Periodically release expired unpaid Razorpay stock reservations.
  const sweepTimer = setInterval(() => {
    void sweepExpiredReservations().catch((err: unknown) => {
      console.error(
        "[ShopSmart] Reservation sweep failed:",
        err instanceof Error ? err.message : "Unknown error",
      );
    });
  }, RESERVATION_POLICY.sweepIntervalMs);
  sweepTimer.unref();

  app.listen(ENV.port, (): void => {
    console.log(`Server running on http://localhost:${ENV.port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("[ShopSmart] Failed to start server:", error);
  process.exit(1);
});

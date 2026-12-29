import { Router } from "express";
import {
  cancelMyOrder,
  createCodOrder,
  createRazorpayOrder,
  getCheckoutQuote,
  getMyOrder,
  listMyOrders,
  markRazorpayFailed,
  reconcileOrderPayment,
  verifyRazorpayPayment,
} from "../controller/orderController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const orderRouter = Router();

orderRouter.use(requireAuth, requireRole("client", "admin"));

orderRouter.get("/checkout-quote", getCheckoutQuote);
orderRouter.post("/cod", createCodOrder);
orderRouter.post("/razorpay/create", createRazorpayOrder);
orderRouter.post("/razorpay/verify", verifyRazorpayPayment);
orderRouter.post("/razorpay/fail", markRazorpayFailed);
orderRouter.get("/", listMyOrders);
orderRouter.get("/:id", getMyOrder);
orderRouter.post("/:id/reconcile", reconcileOrderPayment);
orderRouter.post("/:id/cancel", cancelMyOrder);

export default orderRouter;

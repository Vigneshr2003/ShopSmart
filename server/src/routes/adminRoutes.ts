import { Router } from "express";
import {
  createAdminProduct,
  getAdminOrder,
  getAdminOverview,
  getAdminProduct,
  listAdminOrders,
  listAdminPayments,
  listAdminProducts,
  listAdminUsers,
  listLowStockVariants,
  toggleAdminProductStatus,
  updateAdminOrderStatus,
  updateAdminProduct,
  updateVariantStock,
} from "../controller/adminController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const adminRouter = Router();

// Every admin route requires a valid session AND role === "admin".
adminRouter.use(requireAuth, requireRole("admin"));

adminRouter.get("/overview", getAdminOverview);

adminRouter.get("/products", listAdminProducts);
adminRouter.get("/products/:id", getAdminProduct);
adminRouter.post("/products", createAdminProduct);
adminRouter.patch("/products/:id", updateAdminProduct);
adminRouter.patch("/products/:id/status", toggleAdminProductStatus);

adminRouter.get("/inventory/low-stock", listLowStockVariants);
adminRouter.patch("/inventory/variant", updateVariantStock);

adminRouter.get("/orders", listAdminOrders);
adminRouter.get("/orders/:id", getAdminOrder);
adminRouter.patch("/orders/:id/status", updateAdminOrderStatus);

adminRouter.get("/users", listAdminUsers);
adminRouter.get("/payments", listAdminPayments);

export default adminRouter;

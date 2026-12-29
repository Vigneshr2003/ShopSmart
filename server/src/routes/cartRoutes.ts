import { Router } from "express";
import {
  addCartItem,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from "../controller/cartController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const cartRouter = Router();

cartRouter.use(requireAuth, requireRole("client", "admin"));

cartRouter.get("/", getCart);
cartRouter.post("/items", addCartItem);
cartRouter.patch("/items/:variantId", updateCartItem);
cartRouter.delete("/items/:variantId", removeCartItem);
cartRouter.delete("/", clearCart);

export default cartRouter;

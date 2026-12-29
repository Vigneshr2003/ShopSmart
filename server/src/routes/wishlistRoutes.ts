import { Router } from "express";
import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} from "../controller/wishlistController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const wishlistRouter = Router();

wishlistRouter.use(requireAuth, requireRole("client", "admin"));

wishlistRouter.get("/", getWishlist);
wishlistRouter.post("/:productId", addToWishlist);
wishlistRouter.delete("/:productId", removeFromWishlist);

export default wishlistRouter;

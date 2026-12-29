import { Router } from "express";
import {
  createAddress,
  deleteAddress,
  listAddresses,
  setDefaultAddress,
  updateAddress,
} from "../controller/addressController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const addressRouter = Router();

addressRouter.use(requireAuth, requireRole("client", "admin"));

addressRouter.get("/", listAddresses);
addressRouter.post("/", createAddress);
addressRouter.patch("/:id", updateAddress);
addressRouter.patch("/:id/default", setDefaultAddress);
addressRouter.delete("/:id", deleteAddress);

export default addressRouter;

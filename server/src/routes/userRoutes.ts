import { Router } from "express";
import {
  changeMyPassword,
  getMyProfile,
  getUsers,
  updateMyProfile,
} from "../controller/userController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const userRouter = Router();

userRouter.get("/me", requireAuth, requireRole("client", "admin"), getMyProfile);
userRouter.patch("/me", requireAuth, requireRole("client", "admin"), updateMyProfile);
userRouter.patch(
  "/me/password",
  requireAuth,
  requireRole("client", "admin"),
  changeMyPassword,
);
userRouter.get("/", requireAuth, requireRole("admin"), getUsers);

export default userRouter;

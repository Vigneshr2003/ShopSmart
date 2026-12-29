import { Router } from "express";
import { getMyProfile, getUsers } from "../controller/userController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const userRouter = Router();

userRouter.get("/me", requireAuth, requireRole("client", "admin"), getMyProfile);
userRouter.get("/", requireAuth, requireRole("admin"), getUsers);

export default userRouter;

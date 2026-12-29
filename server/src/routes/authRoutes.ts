import { Router } from "express";
import {
  getCurrentUser,
  login,
  logout,
  requestSignupOtp,
  resendSignupOtp,
  verifySignupOtp,
} from "../controller/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const authRouter = Router();

authRouter.post("/signup/request-otp", requestSignupOtp);
authRouter.post("/signup/resend-otp", resendSignupOtp);
authRouter.post("/signup/verify-otp", verifySignupOtp);
authRouter.post("/login", login);
authRouter.post("/logout", logout);
authRouter.get("/me", requireAuth, getCurrentUser);

export default authRouter;

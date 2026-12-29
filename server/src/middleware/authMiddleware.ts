import type { NextFunction, Request, Response } from "express";
import { AUTH_COOKIE_NAME } from "../config/env.js";
import { findUserById } from "../modules/auth/authStore.js";
import { toPublicUser } from "../types/auth.types.js";
import type { UserRole } from "../types/auth.types.js";
import { verifyAuthToken } from "../utils/token.js";

/**
 * Verifies the HttpOnly JWT cookie and attaches the safe user record to req.user.
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const token = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;

  if (!token) {
    res.status(401).json({ message: "Authentication required. Please log in." });
    return;
  }

  try {
    const payload = verifyAuthToken(token);
    const user = await findUserById(payload.sub);

    if (!user || !user.isVerified) {
      res.status(401).json({ message: "Session is invalid or expired." });
      return;
    }

    req.user = toPublicUser(user);
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired session token." });
  }
}

/**
 * Enforces Role-Based Access Control (RBAC) after requireAuth.
 * Example: router.get("/admin/orders", requireAuth, requireRole("admin"), handler)
 */
export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: "Authentication required." });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        message: "You do not have permission to access this resource.",
      });
      return;
    }

    next();
  };
}

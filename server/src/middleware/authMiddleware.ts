import type { NextFunction, Request, Response } from "express";
import { findUserById } from "../modules/auth/authStore.js";
import { toPublicUser } from "../types/auth.types.js";
import type { UserRole } from "../types/auth.types.js";
import {
  getAuthCookieName,
  resolvePortalFromRequest,
  verifyAuthToken,
} from "../utils/token.js";

/**
 * Verifies the portal-scoped HttpOnly JWT cookie and attaches req.user.
 * Client and Admin sessions stay completely isolated on localhost.
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const portal = resolvePortalFromRequest(req);
  const cookieName = getAuthCookieName(portal);
  const token = req.cookies?.[cookieName] as string | undefined;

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

import jwt from "jsonwebtoken";
import type { CookieOptions, Request, Response } from "express";
import {
  ADMIN_AUTH_COOKIE_NAME,
  CLIENT_AUTH_COOKIE_NAME,
  ENV,
} from "../config/env.js";
import type {
  AuthTokenPayload,
  UserRecord,
  UserRole,
} from "../types/auth.types.js";

const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function getAuthCookieName(portal: UserRole = "client"): string {
  return portal === "admin" ? ADMIN_AUTH_COOKIE_NAME : CLIENT_AUTH_COOKIE_NAME;
}

/**
 * Determines which isolated cookie to read/clear so client (localhost:5173) and
 * admin (localhost:5174) sessions NEVER overwrite each other on the same browser.
 */
export function resolvePortalFromRequest(req: Request): UserRole {
  const headerPortal = req.header("x-auth-portal")?.trim().toLowerCase();
  if (headerPortal === "admin") return "admin";
  if (headerPortal === "client") return "client";

  const queryPortal =
    typeof req.query.portal === "string"
      ? req.query.portal.trim().toLowerCase()
      : "";
  if (queryPortal === "admin") return "admin";
  if (queryPortal === "client") return "client";

  const fullPath = `${req.baseUrl ?? ""}${req.path ?? ""}`;
  if (fullPath.startsWith("/api/admin")) {
    return "admin";
  }

  return "client";
}

export function signAuthToken(user: UserRecord): string {
  const payload: AuthTokenPayload = {
    sub: user.id,
    role: user.role,
    email: user.email,
  };

  return jwt.sign(payload, ENV.jwtSecret, {
    expiresIn: ENV.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, ENV.jwtSecret);
  if (
    typeof decoded !== "object" ||
    decoded === null ||
    typeof decoded.sub !== "string" ||
    typeof decoded.email !== "string" ||
    (decoded.role !== "client" && decoded.role !== "admin")
  ) {
    throw new Error("Invalid token payload");
  }
  return {
    sub: decoded.sub,
    email: decoded.email,
    role: decoded.role,
  };
}

function getCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: ENV.isProduction ? "none" : "lax",
    secure: ENV.isProduction,
    path: "/",
    maxAge: COOKIE_MAX_AGE_MS,
  };
}

export function setAuthCookie(
  res: Response,
  token: string,
  portal: UserRole = "client",
): void {
  res.cookie(getAuthCookieName(portal), token, getCookieOptions());
}

export function clearAuthCookie(
  res: Response,
  portal: UserRole = "client",
): void {
  res.clearCookie(getAuthCookieName(portal), {
    httpOnly: true,
    sameSite: ENV.isProduction ? "none" : "lax",
    secure: ENV.isProduction,
    path: "/",
  });
}

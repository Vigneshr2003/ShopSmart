import jwt from "jsonwebtoken";
import type { CookieOptions, Response } from "express";
import { AUTH_COOKIE_NAME, ENV } from "../config/env.js";
import type { AuthTokenPayload, UserRecord } from "../types/auth.types.js";

const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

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

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: ENV.isProduction ? "none" : "lax",
    secure: ENV.isProduction,
    path: "/",
  });
}

export type UserRole = "client" | "admin";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isVerified: boolean;
  createdAt: string;
}

export interface PendingSignupRecord {
  email: string;
  name: string;
  passwordHash: string;
  otpHash: string;
  expiresAt: string;
  resendAvailableAt: string;
  attempts: number;
  createdAt: string;
}

export interface AuthTokenPayload {
  sub: string;
  role: UserRole;
  email: string;
}

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
  };
}

declare global {
  namespace Express {
    interface Request {
      user?: PublicUser;
    }
  }
}

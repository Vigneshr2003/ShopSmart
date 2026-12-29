import { createContext } from "react";

export interface AdminAuthUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: "client" | "admin";
  readonly isVerified: boolean;
}

export interface AuthContextValue {
  readonly user: AdminAuthUser | null;
  readonly isAuthenticated: boolean;
  readonly isLoading: boolean;
  readonly login: (email: string, password: string) => Promise<AdminAuthUser>;
  readonly logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

import { createContext } from "react";

export type UserRole = "client" | "admin";

export interface AuthUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: UserRole;
  readonly isVerified: boolean;
}

export interface SignupOtpPayload {
  readonly name: string;
  readonly email: string;
  readonly password: string;
}

export interface VerifyOtpPayload {
  readonly email: string;
  readonly otp: string;
}

export interface LoginPayload {
  readonly email: string;
  readonly password: string;
}

export interface OtpRequestResult {
  readonly message: string;
  readonly resendAfterSeconds: number;
}

export interface AuthContextValue {
  readonly user: AuthUser | null;
  readonly isAuthenticated: boolean;
  readonly isLoading: boolean;
  readonly requestSignupOtp: (
    payload: SignupOtpPayload,
  ) => Promise<OtpRequestResult>;
  readonly resendSignupOtp: (email: string) => Promise<OtpRequestResult>;
  readonly verifySignupOtp: (payload: VerifyOtpPayload) => Promise<AuthUser>;
  readonly requestPasswordResetOtp: (email: string) => Promise<OtpRequestResult>;
  readonly resetPasswordWithOtp: (payload: {
    email: string;
    otp: string;
    newPassword: string;
  }) => Promise<string>;
  readonly updateProfile: (name: string) => Promise<AuthUser>;
  readonly changePassword: (payload: {
    currentPassword: string;
    newPassword: string;
  }) => Promise<string>;
  readonly login: (payload: LoginPayload) => Promise<AuthUser>;
  readonly logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

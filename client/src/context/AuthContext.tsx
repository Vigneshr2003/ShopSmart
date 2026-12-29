import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { api } from "../lib/api";
import { AuthContext } from "./authContextDef";
import type {
  AuthUser,
  LoginPayload,
  OtpRequestResult,
  SignupOtpPayload,
  VerifyOtpPayload,
} from "./authContextDef";

/**
 * Real backend-backed AuthProvider for the ShopSmart client storefront.
 * Session persists securely via an HttpOnly cookie issued by Express.
 */
export function AuthProvider({ children }: { readonly children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session from HttpOnly cookie on initial app load.
  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const { data } = await api.get<{ user: AuthUser }>("/auth/me", {
          timeout: 5000,
        });
        if (isMounted && data.user?.role === "client") {
          setUser(data.user);
        }
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void restoreSession();
    return () => {
      isMounted = false;
    };
  }, []);

  const requestSignupOtp = useCallback(
    async (payload: SignupOtpPayload): Promise<OtpRequestResult> => {
      const { data } = await api.post<OtpRequestResult>(
        "/auth/signup/request-otp",
        payload,
      );
      return data;
    },
    [],
  );

  const resendSignupOtp = useCallback(
    async (email: string): Promise<OtpRequestResult> => {
      const { data } = await api.post<OtpRequestResult>(
        "/auth/signup/resend-otp",
        { email },
      );
      return data;
    },
    [],
  );

  const verifySignupOtp = useCallback(
    async (payload: VerifyOtpPayload): Promise<AuthUser> => {
      const { data } = await api.post<{ user: AuthUser }>(
        "/auth/signup/verify-otp",
        payload,
      );
      setUser(data.user);
      return data.user;
    },
    [],
  );

  const requestPasswordResetOtp = useCallback(
    async (email: string): Promise<OtpRequestResult> => {
      const { data } = await api.post<OtpRequestResult>(
        "/auth/forgot-password/request-otp",
        { email },
      );
      return data;
    },
    [],
  );

  const resetPasswordWithOtp = useCallback(
    async (payload: {
      email: string;
      otp: string;
      newPassword: string;
    }): Promise<string> => {
      const { data } = await api.post<{ message: string }>(
        "/auth/forgot-password/reset",
        payload,
      );
      return data.message;
    },
    [],
  );

  const updateProfile = useCallback(async (name: string): Promise<AuthUser> => {
    const { data } = await api.patch<{ user: AuthUser }>("/users/me", { name });
    setUser(data.user);
    return data.user;
  }, []);

  const changePassword = useCallback(
    async (payload: {
      currentPassword: string;
      newPassword: string;
    }): Promise<string> => {
      const { data } = await api.patch<{ message: string }>(
        "/users/me/password",
        payload,
      );
      return data.message;
    },
    [],
  );

  const login = useCallback(
    async (payload: LoginPayload): Promise<AuthUser> => {
      const { data } = await api.post<{ user: AuthUser }>("/auth/login", {
        ...payload,
        portal: "client",
      });
      setUser(data.user);
      return data.user;
    },
    [],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isLoading,
        requestSignupOtp,
        resendSignupOtp,
        verifySignupOtp,
        requestPasswordResetOtp,
        resetPasswordWithOtp,
        updateProfile,
        changePassword,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

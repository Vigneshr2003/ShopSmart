import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { api } from "../lib/api";
import { AuthContext } from "./authContextDef";
import type { AdminAuthUser } from "./authContextDef";

export function AuthProvider({ children }: { readonly children: ReactNode }) {
  const [user, setUser] = useState<AdminAuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get<{ user: AdminAuthUser }>("/auth/me")
      .then(({ data }) => {
        if (active && data.user?.role === "admin") {
          setUser(data.user);
        } else if (active) {
          setUser(null);
        }
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post<{ user: AdminAuthUser }>("/auth/login", {
      email,
      password,
      portal: "admin",
    });
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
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
        isAuthenticated: user !== null && user.role === "admin",
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

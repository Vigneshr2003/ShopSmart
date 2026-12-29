import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import type { UserRole } from "../../context/authContextDef";
import { useAuth } from "../../hooks/useAuth";

interface RequireAuthProps {
  readonly children: ReactNode;
  readonly allowedRoles?: readonly UserRole[];
}

/**
 * Protects private routes with authentication + RBAC role checks.
 * Waits for initial /auth/me session check so refreshing a protected route
 * never flashes the login screen unnecessarily.
 */
export function RequireAuth({
  children,
  allowedRoles = ["client"],
}: RequireAuthProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-[55svh] items-center justify-center bg-ivory">
        <p className="editorial-label text-muted">Checking session...</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    const from = `${location.pathname}${location.search}`;
    return <Navigate to="/login" state={{ from }} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

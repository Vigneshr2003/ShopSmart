import { useState } from "react";
import type { FormEvent } from "react";
import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { BrandLogo } from "../components/BrandLogo";
import { useAuth } from "../hooks/useAuth";
import { extractApiError } from "../lib/api";

export function Login() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isLoading && isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Enter both your admin email and password.");
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-svh items-center justify-center bg-charcoal px-4 py-10">
      <div className="w-full max-w-md border border-ivory/15 bg-ivory p-7 sm:p-9">
        <div className="mb-6 flex items-center justify-between">
          <BrandLogo tone="dark" />
          <ShieldCheck size={20} strokeWidth={1.6} className="text-olive" />
        </div>

        <p className="label-caps text-olive">Protected Portal</p>
        <h1 className="mt-1.5 font-display text-[1.75rem] font-semibold leading-tight text-charcoal">
          Admin Sign In
        </h1>
        <p className="mt-1 text-[0.84rem] text-muted">
          Restricted to authorized ShopSmart administrators. Customer accounts
          cannot access this console.
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="label-caps mb-1 block text-muted"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@shopsmart.com"
              className="w-full border border-border bg-surface px-3 py-2.5 text-[0.9rem] text-charcoal focus:border-olive focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="label-caps mb-1 block text-muted"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-border bg-surface px-3 py-2.5 pr-10 text-[0.9rem] text-charcoal focus:border-olive focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer p-1 text-muted hover:text-charcoal"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="border-l-2 border-error bg-error/8 px-3 py-2 text-[0.8rem] text-error"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 bg-charcoal text-[0.78rem] font-medium uppercase tracking-[0.12em] text-ivory transition-colors hover:bg-olive disabled:cursor-wait disabled:opacity-65"
          >
            {submitting && <Loader2 size={15} className="animate-spin" />}
            {submitting ? "Signing In..." : "Sign In to Admin"}
          </button>
        </form>
      </div>
    </div>
  );
}

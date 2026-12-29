import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2, MailCheck } from "lucide-react";
import {
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import collectionMen768 from "../assets/images/optimized/collection-men-768.webp";
import { MOTION_EASE } from "../config/motion";
import { useAuth } from "../hooks/useAuth";
import { extractApiError } from "../lib/api";
import { Button } from "../components/common/Button";
import { Container } from "../components/common/Container";

type AuthMode = "login" | "signup";

interface LocationState {
  readonly from?: string;
}

export function Auth() {
  const {
    isAuthenticated,
    isLoading,
    login,
    requestSignupOtp,
    resendSignupOtp,
    verifySignupOtp,
    requestPasswordResetOtp,
    resetPasswordWithOtp,
  } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as LocationState | null;
  const redirectTarget = state?.from ?? "/account";

  const mode: AuthMode =
    searchParams.get("mode") === "signup" ? "signup" : "login";

  // Form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // OTP verification & forgot-password step state
  const [otpStep, setOtpStep] = useState(false);
  const [forgotStep, setForgotStep] = useState<"none" | "email" | "verify">("none");
  const [otp, setOtp] = useState("");
  const [resendSeconds, setResendSeconds] = useState(0);

  // UI feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Countdown timer for Resend OTP button.
  useEffect(() => {
    if (resendSeconds <= 0) {
      return;
    }
    const timerId = window.setTimeout(
      () => setResendSeconds((prev) => prev - 1),
      1000,
    );
    return () => window.clearTimeout(timerId);
  }, [resendSeconds]);

  if (!isLoading && isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  const switchMode = (nextMode: AuthMode) => {
    setError(null);
    setStatusMessage(null);
    setOtpStep(false);
    setForgotStep("none");
    setOtp("");
    setNewPassword("");
    setSearchParams(nextMode === "signup" ? { mode: "signup" } : {}, {
      replace: true,
    });
  };

  const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setStatusMessage(null);

    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: normalizedEmail, password });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestOtpSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setStatusMessage(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await requestSignupOtp({
        name: trimmedName,
        email: trimmedEmail,
        password,
      });
      setOtpStep(true);
      setOtp("");
      setResendSeconds(result.resendAfterSeconds);
      setStatusMessage(result.message);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtpSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setStatusMessage(null);

    const cleanedOtp = otp.replace(/\D/g, "").slice(0, 6);
    if (cleanedOtp.length !== 6) {
      setError("Please enter the 6-digit verification code.");
      return;
    }

    setIsSubmitting(true);
    try {
      await verifySignupOtp({ email: email.trim(), otp: cleanedOtp });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendSeconds > 0 || isSubmitting) {
      return;
    }
    setError(null);
    setStatusMessage(null);
    setIsSubmitting(true);
    try {
      const result =
        forgotStep === "verify"
          ? await requestPasswordResetOtp(email.trim())
          : await resendSignupOtp(email.trim());
      setResendSeconds(result.resendAfterSeconds);
      setStatusMessage(result.message);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setStatusMessage(null);

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await requestPasswordResetOtp(trimmedEmail);
      setForgotStep("verify");
      setOtp("");
      setResendSeconds(result.resendAfterSeconds);
      setStatusMessage(result.message);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setStatusMessage(null);

    const cleanedOtp = otp.replace(/\D/g, "").slice(0, 6);
    if (cleanedOtp.length !== 6) {
      setError("Please enter the 6-digit verification code.");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      const message = await resetPasswordWithOtp({
        email: email.trim(),
        otp: cleanedOtp,
        newPassword,
      });
      setForgotStep("none");
      setOtp("");
      setNewPassword("");
      setPassword("");
      setStatusMessage(message);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const redirectedFromProtected =
    redirectTarget === "/orders" ||
    redirectTarget === "/wishlist" ||
    redirectTarget === "/account" ||
    redirectTarget === "/checkout";

  return (
    <section className="bg-ivory py-10 sm:py-14 lg:rounded-b-[32px] lg:py-16">
      <Container>
        <div className="mx-auto grid max-w-5xl grid-cols-1 overflow-hidden border border-border bg-surface lg:grid-cols-12">
          {/* Editorial Side Image */}
          <div className="relative hidden overflow-hidden bg-charcoal lg:col-span-5 lg:block">
            <img
              src={collectionMen768}
              alt="ShopSmart editorial menswear"
              className="h-full w-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-8 text-ivory">
              <p className="editorial-label text-[0.62rem] text-olive-light">
                ShopSmart Member
              </p>
              <h2 className="mt-2 font-display text-[1.85rem] leading-[1.08] font-semibold">
                Your wardrobe, orders &amp; saved picks in one place.
              </h2>
            </div>
          </div>

          {/* Auth Form Panel */}
          <div className="p-6 sm:p-10 lg:col-span-7 lg:p-12">
            {!otpStep && forgotStep === "none" && (
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="inline-flex border border-border bg-ivory p-1"
              >
                {(["login", "signup"] as const).map((tab) => {
                  const isActive = mode === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      disabled={isSubmitting}
                      onClick={() => switchMode(tab)}
                      className={`relative min-h-[38px] cursor-pointer px-6 text-[0.76rem] font-medium uppercase tracking-[0.12em] transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                        isActive ? "text-ivory" : "text-charcoal hover:text-olive"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="auth-mode-tab"
                          transition={{
                            duration: 0.25,
                            ease: MOTION_EASE.editorial,
                          }}
                          className="absolute inset-0 bg-charcoal"
                        />
                      )}
                      <span className="relative z-10">
                        {tab === "login" ? "Login" : "Sign Up"}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {forgotStep !== "none" ? (
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setForgotStep("none");
                    setError(null);
                    setStatusMessage(null);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[0.8rem] font-medium text-muted transition-colors hover:text-charcoal"
                >
                  <ArrowLeft size={15} strokeWidth={1.6} />
                  Back to Login
                </button>

                <div className="mt-5 inline-flex h-12 w-12 items-center justify-center bg-ivory text-olive">
                  <KeyRound size={22} strokeWidth={1.5} aria-hidden="true" />
                </div>

                <h1 className="mt-4 font-display text-[clamp(1.75rem,3.2vw,2.35rem)] leading-[1.06] font-semibold text-charcoal">
                  Reset password.
                </h1>
                <p className="mt-1.5 text-[0.9rem] leading-[1.6] text-muted">
                  {forgotStep === "email"
                    ? "Enter your account email and we will send a 6-digit verification code."
                    : `Enter the 6-digit code sent to ${email} and choose a new password.`}
                </p>

                {forgotStep === "email" ? (
                  <form
                    onSubmit={(e) => void handleForgotEmailSubmit(e)}
                    className="mt-7 space-y-5"
                    noValidate
                  >
                    <div>
                      <label
                        htmlFor="forgot-email"
                        className="editorial-label mb-1.5 block text-[0.64rem] text-muted"
                      >
                        Email Address
                      </label>
                      <input
                        id="forgot-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full border-b border-border bg-transparent py-2.5 text-[0.96rem] text-charcoal placeholder:text-muted/55 focus:border-olive focus:outline-none"
                      />
                    </div>

                    {error && (
                      <p
                        role="alert"
                        className="border-l-2 border-error bg-error/8 px-3.5 py-2.5 text-[0.84rem] text-error"
                      >
                        {error}
                      </p>
                    )}

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      showArrow
                      loading={isSubmitting}
                      className="w-full"
                    >
                      {isSubmitting ? "Sending Code..." : "Send Reset Code"}
                    </Button>
                  </form>
                ) : (
                  <>
                    <form
                      onSubmit={(e) => void handleResetPasswordSubmit(e)}
                      className="mt-7 space-y-5"
                      noValidate
                    >
                      <div>
                        <label
                          htmlFor="reset-otp"
                          className="editorial-label mb-2 block text-[0.64rem] text-muted"
                        >
                          6-Digit Reset Code
                        </label>
                        <input
                          id="reset-otp"
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={6}
                          value={otp}
                          onChange={(e) =>
                            setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                          }
                          placeholder="000000"
                          className="w-full border border-border bg-ivory/60 py-3.5 text-center font-display text-[1.85rem] font-semibold tracking-[0.4em] text-charcoal placeholder:text-muted/35 focus:border-olive focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="reset-new-password"
                          className="editorial-label mb-1.5 block text-[0.64rem] text-muted"
                        >
                          New Password
                        </label>
                        <div className="relative">
                          <input
                            id="reset-new-password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Minimum 6 characters"
                            className="w-full border-b border-border bg-transparent py-2.5 pr-10 text-[0.96rem] text-charcoal placeholder:text-muted/55 focus:border-olive focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={
                              showPassword ? "Hide password" : "Show password"
                            }
                            className="absolute top-1/2 right-0 -translate-y-1/2 cursor-pointer p-2 text-muted hover:text-charcoal"
                          >
                            {showPassword ? (
                              <EyeOff size={17} strokeWidth={1.6} />
                            ) : (
                              <Eye size={17} strokeWidth={1.6} />
                            )}
                          </button>
                        </div>
                      </div>

                      {statusMessage && (
                        <p
                          role="status"
                          className="border-l-2 border-olive bg-ivory px-3.5 py-2.5 text-[0.84rem] text-charcoal"
                        >
                          {statusMessage}
                        </p>
                      )}

                      {error && (
                        <p
                          role="alert"
                          className="border-l-2 border-error bg-error/8 px-3.5 py-2.5 text-[0.84rem] text-error"
                        >
                          {error}
                        </p>
                      )}

                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        showArrow
                        loading={isSubmitting}
                        className="w-full"
                      >
                        {isSubmitting ? "Resetting..." : "Reset Password"}
                      </Button>
                    </form>

                    <div className="mt-5 flex items-center justify-between text-[0.84rem] text-muted">
                      <span>Didn&apos;t receive the code?</span>
                      <button
                        type="button"
                        disabled={resendSeconds > 0 || isSubmitting}
                        onClick={() => void handleResendOtp()}
                        className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-charcoal underline underline-offset-4 hover:text-olive disabled:cursor-not-allowed disabled:text-muted disabled:no-underline"
                      >
                        {isSubmitting && resendSeconds <= 0 && (
                          <Loader2
                            size={13}
                            aria-hidden="true"
                            className="animate-spin motion-reduce:animate-none"
                          />
                        )}
                        {resendSeconds > 0
                          ? `Resend in ${resendSeconds}s`
                          : "Resend Code"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : otpStep ? (
              /* Step 2: Verify Email OTP (Signup) */
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep(false);
                    setError(null);
                    setStatusMessage(null);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[0.8rem] font-medium text-muted transition-colors hover:text-charcoal"
                >
                  <ArrowLeft size={15} strokeWidth={1.6} />
                  Change details
                </button>

                <div className="mt-5 inline-flex h-12 w-12 items-center justify-center bg-ivory text-olive">
                  <MailCheck size={24} strokeWidth={1.5} aria-hidden="true" />
                </div>

                <h1 className="mt-4 font-display text-[clamp(1.8rem,3.4vw,2.45rem)] leading-[1.04] font-semibold text-charcoal">
                  Verify your email.
                </h1>
                <p className="mt-1.5 text-[0.92rem] leading-[1.6] text-muted">
                  Enter the 6-digit code sent to{" "}
                  <strong className="font-medium text-charcoal">{email}</strong>.
                </p>

                <form
                  onSubmit={(event) => void handleVerifyOtpSubmit(event)}
                  className="mt-7 space-y-5"
                  noValidate
                >
                  <div>
                    <label
                      htmlFor="auth-otp"
                      className="editorial-label mb-2 block text-[0.64rem] text-muted"
                    >
                      6-Digit Verification Code
                    </label>
                    <input
                      id="auth-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={otp}
                      onChange={(event) =>
                        setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      placeholder="000000"
                      className="w-full border border-border bg-ivory/60 py-3.5 text-center font-display text-[1.85rem] font-semibold tracking-[0.4em] text-charcoal placeholder:text-muted/35 focus:border-olive focus:outline-none"
                    />
                  </div>

                  {statusMessage && (
                    <p
                      role="status"
                      className="border-l-2 border-olive bg-ivory px-3.5 py-2.5 text-[0.84rem] text-charcoal"
                    >
                      {statusMessage}
                    </p>
                  )}

                  {error && (
                    <p
                      role="alert"
                      className="border-l-2 border-error bg-error/8 px-3.5 py-2.5 text-[0.84rem] text-error"
                    >
                      {error}
                    </p>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    showArrow
                    loading={isSubmitting}
                    className="w-full"
                  >
                    {isSubmitting ? "Verifying..." : "Verify & Create Account"}
                  </Button>
                </form>

                <div className="mt-5 flex items-center justify-between text-[0.84rem] text-muted">
                  <span>Didn&apos;t receive the code?</span>
                  <button
                    type="button"
                    disabled={resendSeconds > 0 || isSubmitting}
                    onClick={() => void handleResendOtp()}
                    className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-charcoal underline underline-offset-4 transition-colors hover:text-olive disabled:cursor-not-allowed disabled:text-muted disabled:no-underline"
                  >
                    {isSubmitting && resendSeconds <= 0 && (
                      <Loader2
                        size={13}
                        aria-hidden="true"
                        className="animate-spin motion-reduce:animate-none"
                      />
                    )}
                    {resendSeconds > 0
                      ? `Resend in ${resendSeconds}s`
                      : "Resend OTP"}
                  </button>
                </div>
              </div>
            ) : (
              /* Step 1: Login or Sign Up details */
              <>
                <h1 className="mt-6 font-display text-[clamp(1.85rem,3.6vw,2.6rem)] leading-[1.04] font-semibold text-charcoal">
                  {mode === "login" ? "Welcome back." : "Create your account."}
                </h1>
                <p className="mt-1.5 text-[0.9rem] text-muted">
                  {redirectedFromProtected && redirectTarget !== "/account"
                    ? `Sign in to continue to ${redirectTarget.slice(1)}.`
                    : mode === "login"
                      ? "Sign in to access your profile, orders, and wishlist."
                      : "We will send a 6-digit verification code to your email."}
                </p>

                <form
                  onSubmit={(event) =>
                    void (mode === "login"
                      ? handleLoginSubmit(event)
                      : handleRequestOtpSubmit(event))
                  }
                  className="mt-7 space-y-5"
                  noValidate
                >
                  {mode === "signup" && (
                    <div>
                      <label
                        htmlFor="auth-name"
                        className="editorial-label mb-1.5 block text-[0.64rem] text-muted"
                      >
                        Full Name
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Priya Sharma"
                        className="w-full border-b border-border bg-transparent py-2.5 text-[0.96rem] text-charcoal placeholder:text-muted/55 transition-colors focus:border-olive focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="editorial-label mb-1.5 block text-[0.64rem] text-muted"
                    >
                      Email Address
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="w-full border-b border-border bg-transparent py-2.5 text-[0.96rem] text-charcoal placeholder:text-muted/55 transition-colors focus:border-olive focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="auth-password"
                        className="editorial-label block text-[0.64rem] text-muted"
                      >
                        Password
                      </label>
                      {mode === "login" && (
                        <button
                          type="button"
                          onClick={() => {
                            setError(null);
                            setStatusMessage(null);
                            setForgotStep("email");
                          }}
                          className="cursor-pointer text-[0.76rem] font-medium text-olive hover:text-charcoal"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        id="auth-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete={
                          mode === "login" ? "current-password" : "new-password"
                        }
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full border-b border-border bg-transparent py-2.5 pr-10 text-[0.96rem] text-charcoal placeholder:text-muted/55 transition-colors focus:border-olive focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute top-1/2 right-0 -translate-y-1/2 cursor-pointer p-2 text-muted transition-colors hover:text-charcoal"
                      >
                        {showPassword ? (
                          <EyeOff size={17} strokeWidth={1.6} />
                        ) : (
                          <Eye size={17} strokeWidth={1.6} />
                        )}
                      </button>
                    </div>
                  </div>

                  {statusMessage && (
                    <p
                      role="status"
                      className="border-l-2 border-olive bg-ivory px-3.5 py-2.5 text-[0.84rem] text-charcoal"
                    >
                      {statusMessage}
                    </p>
                  )}

                  {error && (
                    <p
                      role="alert"
                      className="border-l-2 border-error bg-error/8 px-3.5 py-2.5 text-[0.84rem] text-error"
                    >
                      {error}
                    </p>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    showArrow
                    loading={isSubmitting}
                    className="w-full"
                  >
                    {isSubmitting
                      ? mode === "login"
                        ? "Signing In..."
                        : "Sending OTP..."
                      : mode === "login"
                        ? "Login"
                        : "Create Account"}
                  </Button>
                </form>
              </>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

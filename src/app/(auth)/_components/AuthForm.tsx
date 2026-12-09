"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bounce, toast, ToastOptions } from "react-toastify";
import { signIn, signUp } from "@/lib/auth-client";

type AuthMode = "sign-in" | "sign-up";

const toastConfig: ToastOptions = {
  position: "top-right",
  autoClose: 3000,
  hideProgressBar: true,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  theme: "dark",
  transition: Bounce,
};

const AUTH_COPY: Record<
  AuthMode,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    googleLabel: string;
    submitLabel: string;
    submittingLabel: string;
    switchPrompt: string;
    switchLabel: string;
    switchHref: string;
  }
> = {
  "sign-in": {
    eyebrow: "MEMBER ACCESS",
    title: "SIGN IN",
    subtitle:
      "Log back in to track today's lifts, saved workouts, and daily goals.",
    googleLabel: "Continue with Google",
    submitLabel: "Sign In",
    submittingLabel: "Signing In...",
    switchPrompt: "New to FitLog?",
    switchLabel: "Create an account",
    switchHref: "/sign-up",
  },
  "sign-up": {
    eyebrow: "JOIN FITLOG",
    title: "CREATE ACCOUNT",
    subtitle:
      "Build your personal workout plan, save favorite lifts, and train with intent.",
    googleLabel: "Sign up with Google",
    submitLabel: "Create Account",
    submittingLabel: "Creating Account...",
    switchPrompt: "Already have an account?",
    switchLabel: "Sign in",
    switchHref: "/sign-in",
  },
};

/**
 * Shared authentication form supporting email/password and Google OAuth
 * for both sign-in and sign-up routes.
 */
const AuthForm = ({ mode }: { mode: AuthMode }) => {
  const router = useRouter();
  const copy = AUTH_COPY[mode];
  const isSignUp = mode === "sign-up";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isBusy = isSubmitting || isGoogleLoading;

  const handleGoogleAuth = async () => {
    setErrorMessage(null);
    setIsGoogleLoading(true);

    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (error) {
        const message =
          error.message || "Unable to continue with Google. Please try again.";
        setErrorMessage(message);
        toast.error(message, toastConfig);
        setIsGoogleLoading(false);
      }
    } catch {
      const message = "Something went wrong connecting to Google.";
      setErrorMessage(message);
      toast.error(message, toastConfig);
      setIsGoogleLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (isSignUp && !trimmedName) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    if (!trimmedEmail) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    if (isSignUp && password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = isSignUp
        ? await signUp.email({
            name: trimmedName,
            email: trimmedEmail,
            password,
            callbackURL: "/",
          })
        : await signIn.email({
            email: trimmedEmail,
            password,
            rememberMe,
            callbackURL: "/",
          });

      if (result.error) {
        const message =
          result.error.message ||
          (isSignUp
            ? "Could not create your account."
            : "Invalid email or password.");
        setErrorMessage(message);
        toast.error(message, toastConfig);
        return;
      }

      toast.success(
        isSignUp
          ? "Account created! Welcome to FitLog."
          : "Signed in successfully.",
        toastConfig,
      );
      router.push("/");
      router.refresh();
    } catch {
      const message = "Authentication request failed. Please try again.";
      setErrorMessage(message);
      toast.error(message, toastConfig);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="flex min-h-[calc(100vh-126px)] items-center justify-center bg-[#0B0C0E] px-4 py-10 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-2 text-xs font-medium text-[#646A73] transition hover:text-white"
        >
          <span className="text-base leading-none">←</span>
          Back to Library
        </Link>

        <div className="overflow-hidden rounded-2xl border border-[#272B31] bg-[#15171C] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.3)] sm:p-8">
          {/* Header */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#C2F800]">
              {copy.eyebrow}
            </p>
            <h1 className="mt-2 text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
              {copy.title}
            </h1>
            <p className="mt-2 text-xs leading-5 text-[#7D838D] sm:text-sm">
              {copy.subtitle}
            </p>
          </div>

          {/* Google OAuth Button */}
          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={isBusy}
            className="mt-6 flex w-full cursor-pointer items-center justify-center gap-3 rounded-lg border border-[#30343A] bg-[#111318] px-4 py-3 text-xs font-bold uppercase tracking-wide text-white transition hover:border-[#C2F800]/60 hover:bg-[#1B1E24] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <GoogleIcon />
            <span>
              {isGoogleLoading ? "Connecting to Google..." : copy.googleLabel}
            </span>
          </button>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#25282D]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#646A73]">
              Or with email
            </span>
            <div className="h-px flex-1 bg-[#25282D]" />
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300"
            >
              {errorMessage}
            </div>
          )}

          {/* Email & Password Form */}
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#8B919A]"
                >
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isBusy}
                  placeholder="Alex Mercer"
                  className="w-full rounded-lg border border-[#272B31] bg-[#111318] px-3.5 py-2.5 text-sm text-white placeholder:text-[#646A73] outline-none transition focus:border-[#C2F800] disabled:opacity-60"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#8B919A]"
              >
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isBusy}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-[#272B31] bg-[#111318] px-3.5 py-2.5 text-sm text-white placeholder:text-[#646A73] outline-none transition focus:border-[#C2F800] disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#8B919A]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  required
                  minLength={isSignUp ? 8 : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isBusy}
                  placeholder={isSignUp ? "At least 8 characters" : "••••••••"}
                  className="w-full rounded-lg border border-[#272B31] bg-[#111318] py-2.5 pl-3.5 pr-10 text-sm text-white placeholder:text-[#646A73] outline-none transition focus:border-[#C2F800] disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#646A73] transition hover:text-white"
                >
                  <PasswordEyeIcon open={showPassword} />
                </button>
              </div>
            </div>

            {!isSignUp && (
              <label className="flex cursor-pointer items-center gap-2 text-xs text-[#8B919A] select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={isBusy}
                  className="h-3.5 w-3.5 rounded border-[#30343A] bg-[#111318] accent-[#C2F800]"
                />
                <span>Keep me signed in</span>
              </label>
            )}

            <button
              type="submit"
              disabled={isBusy}
              className="mt-2 w-full cursor-pointer rounded-md bg-[#C2F800] px-5 py-3 text-xs font-black uppercase tracking-wider text-black transition hover:bg-[#b1e600] hover:shadow-[0_0_20px_rgba(194,248,0,0.18)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? copy.submittingLabel : copy.submitLabel}
            </button>
          </form>

          {/* Footer Switch */}
          <div className="mt-6 border-t border-[#25282D] pt-5 text-center text-xs text-[#7D838D]">
            {copy.switchPrompt}{" "}
            <Link
              href={copy.switchHref}
              className="font-bold text-[#C2F800] transition hover:underline"
            >
              {copy.switchLabel}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

const GoogleIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="h-4 w-4 shrink-0"
  >
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

const PasswordEyeIcon = ({ open }: { open: boolean }) =>
  open ? (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 3l18 18M10.58 10.58a2 2 0 0 0 2.83 2.83M9.88 4.24A10.94 10.94 0 0 1 12 4c5 0 9.27 3.11 11 7.5a11.83 11.83 0 0 1-2.17 3.36M6.61 6.61A11.86 11.86 0 0 0 1 11.5C2.73 15.89 7 19 12 19a10.9 10.9 0 0 0 5.39-1.39"
      />
    </svg>
  ) : (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7Z"
      />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );

export default AuthForm;

"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { AuthShell } from "@/components/auth-shell";
import { createClient } from "@/lib/supabase/browser";

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthShell><p>Loading sign-in...</p></AuthShell>}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const isRecovery = searchParams.get("mode") === "recovery";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsBusy(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();
      if (isRecovery) {
        const { error: updateError } = await supabase.auth.updateUser({
          password,
        });
        if (updateError) throw updateError;
        setPassword("");
        setMessage("Your password has been updated. You can now sign in.");
        router.replace("/login");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        router.replace("/");
        router.refresh();
      }
    } catch (authError) {
      setError(
        authError instanceof Error
          ? authError.message
          : "We couldn't complete your request. Please try again.",
      );
    } finally {
      setIsBusy(false);
    }
  }

  async function handleGoogleSignIn() {
    setIsBusy(true);
    setError("");
    setMessage("");
    try {
      const { error: signInError } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin },
      });
      if (signInError) throw signInError;
    } catch (authError) {
      setError(
        authError instanceof Error
          ? authError.message
          : "Google sign-in couldn't be started. Please try again.",
      );
      setIsBusy(false);
    }
  }

  async function handlePasswordReset() {
    if (!email) {
      setError("Enter your email address first.");
      return;
    }
    setIsBusy(true);
    setError("");
    setMessage("");
    try {
      const { error: resetError } = await createClient().auth.resetPasswordForEmail(
        email,
        { redirectTo: `${window.location.origin}/login?mode=recovery` },
      );
      if (resetError) throw resetError;
      setMessage("Check your email for a password reset link.");
    } catch (authError) {
      setError(
        authError instanceof Error
          ? authError.message
          : "We couldn't send a reset link. Please try again.",
      );
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <AuthShell>
      <h1 className="c-auth-card__title">
        {isRecovery ? "Choose a new password" : "Welcome back"}
      </h1>
      <p className="c-auth-card__subtitle">
        {isRecovery
          ? "Enter a new password for your account."
          : "Sign in to view your tickets and orders."}
      </p>

      <form className="c-auth-form" onSubmit={handleSubmit}>
        <label className="c-auth-form__label" htmlFor="email">
          Email
        </label>
        <input
          autoComplete="email"
          className="c-auth-form__input"
          id="email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          required
          type="email"
          value={email}
        />
        <label className="c-auth-form__label" htmlFor="password">
          {isRecovery ? "New password" : "Password"}
        </label>
        <input
          autoComplete={isRecovery ? "new-password" : "current-password"}
          className="c-auth-form__input"
          id="password"
          minLength={6}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="At least 6 characters"
          required
          type="password"
          value={password}
        />
        {!isRecovery && (
          <button
            className="c-auth-form__text-button c-auth-form__forgot"
            disabled={isBusy}
            onClick={handlePasswordReset}
            type="button"
          >
            Forgot password?
          </button>
        )}
        {error && (
          <p className="c-auth-form__feedback c-auth-form__feedback--error" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="c-auth-form__feedback" role="status">
            {message}
          </p>
        )}
        <button className="c-auth-form__submit" disabled={isBusy} type="submit">
          {isBusy
            ? "Please wait..."
            : isRecovery
              ? "Update password"
              : "Sign in"}
        </button>
      </form>

      {!isRecovery && (
        <>
          <div className="c-auth-form__separator">
            <span>or continue with</span>
          </div>
          <button
            className="c-auth-form__google"
            disabled={isBusy}
            onClick={handleGoogleSignIn}
            type="button"
          >
            <GoogleMark />
            Continue with Google
          </button>
          <p className="c-auth-form__switch">
            New here?{" "}
            <Link href="/register" className="c-auth-form__link">
              Create an account
            </Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" className="size-4" viewBox="0 0 48 48">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.62 5.91c4.44-4.1 7.15-10.14 7.15-17.56Z" />
      <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.86.92 7.51 2.56 10.78l7.97-6.19Z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.62-5.91c-2.12 1.42-4.84 2.26-8.28 2.26-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
    </svg>
  );
}
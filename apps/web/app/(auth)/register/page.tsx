"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthShell } from "@/components/auth-shell";
import { createClient } from "@/lib/supabase/browser";

type RequestedRole = "attendee" | "organizer";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [requestedRole, setRequestedRole] = useState<RequestedRole>("attendee");
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsBusy(true);
    setError("");
    setMessage("");
    try {
      const supabase = createClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName, requested_role: requestedRole },
          emailRedirectTo: window.location.origin,
        },
      });
      if (signUpError) throw signUpError;

      if (data.session) {
        router.replace("/");
        router.refresh();
      } else {
        setMessage(
          "If this email can be registered, check your inbox for a confirmation link.",
        );
      }
    } catch (authError) {
      setError(
        authError instanceof Error
          ? authError.message
          : "We couldn't create your account. Please try again.",
      );
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <AuthShell>
      <h1 className="c-auth-card__title">Create account</h1>
      <p className="c-auth-card__subtitle">It takes less than a minute.</p>

      <form className="c-auth-form" onSubmit={handleSubmit}>
        <label className="c-auth-form__label" htmlFor="full-name">
          Full name
        </label>
        <input
          autoComplete="name"
          className="c-auth-form__input"
          id="full-name"
          onChange={(event) => setFullName(event.target.value)}
          placeholder="Alex Rivera"
          required
          value={fullName}
        />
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
          Password
        </label>
        <input
          autoComplete="new-password"
          className="c-auth-form__input"
          id="password"
          minLength={6}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="At least 6 characters"
          required
          type="password"
          value={password}
        />
        <fieldset className="c-auth-form__roles">
          <legend className="c-auth-form__label">I want to</legend>
          <div className="c-auth-form__role-options">
            <button
              aria-pressed={requestedRole === "attendee"}
              className={`c-auth-form__role${requestedRole === "attendee" ? " c-auth-form__role--selected" : ""}`}
              onClick={() => setRequestedRole("attendee")}
              type="button"
            >
              Attend events
            </button>
            <button
              aria-pressed={requestedRole === "organizer"}
              className={`c-auth-form__role${requestedRole === "organizer" ? " c-auth-form__role--selected" : ""}`}
              onClick={() => setRequestedRole("organizer")}
              type="button"
            >
              Organize events
            </button>
          </div>
          {requestedRole === "organizer" && (
            <p className="c-auth-form__hint">
              Organizer access is requested and must be approved by an
              administrator.
            </p>
          )}
        </fieldset>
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
          {isBusy ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="c-auth-form__switch">
        Already have an account?{" "}
        <Link href="/login" className="c-auth-form__link">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}

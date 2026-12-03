"use client";

import { useState } from "react";

import type { AuthState } from "@/lib/admin-types";

const messages: Record<string, string> = {
  not_configured:
    "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local.",
  required: "Enter your email and password.",
  invalid_credentials:
    "Invalid email or password. Make sure oh3032013@gmail.com is created and confirmed in Supabase → Authentication → Users.",
  email_not_confirmed:
    "This email is not confirmed yet in Supabase Auth. Open Supabase → Authentication → Users and confirm the account.",
  not_admin:
    "This account is not on the admin list. Add it to public.admin_users first.",
  auth_callback_failed:
    "The verification or reset link is invalid or has expired. Please try again.",
  otp_expired:
    "That email link expired or was already opened by an email previewer. Request a fresh one or use the 6-digit code from your email.",
  email_rate_limit:
    "Supabase's built-in email limit (2 emails/hour) was reached. Configure Custom SMTP in Supabase → Project Settings → Authentication to remove this limit, or wait before requesting a new email.",
};

type ViewMode = "credentials" | "verify_email" | "forgot";

type AuthApiResult = AuthState & { redirectTo?: string };

async function postAuth(payload: Record<string, unknown>): Promise<AuthApiResult> {
  const response = await fetch("/api/admin/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return (await response.json()) as AuthApiResult;
}

export function LoginForm({
  initialError,
  defaultEmail = "oh3032013@gmail.com",
}: {
  initialError?: string;
  defaultEmail?: string;
}) {
  const [email, setEmail] = useState(defaultEmail ?? "");
  const [password, setPassword] = useState("");
  const [otpToken, setOtpToken] = useState("");
  const [recoveryToken, setRecoveryToken] = useState("");
  const [view, setView] = useState<ViewMode>("credentials");

  const [signInState, setSignInState] = useState<AuthState>({
    error: initialError ?? null,
    step: "credentials",
    email: defaultEmail,
  });
  const [otpState, setOtpState] = useState<AuthState>({
    error: null,
    step: "verify_email",
  });
  const [forgotState, setForgotState] = useState<AuthState>({
    error: null,
    email: defaultEmail,
  });
  const [recoveryOtpState, setRecoveryOtpState] = useState<AuthState>({
    error: null,
    email: defaultEmail,
  });

  const [signInPending, setSignInPending] = useState(false);
  const [otpPending, setOtpPending] = useState(false);
  const [resending, setResending] = useState(false);
  const [forgotPending, setForgotPending] = useState(false);
  const [recoveryOtpPending, setRecoveryOtpPending] = useState(false);

  const activeEmail = signInState.email || email;

  async function handleSignIn(event: React.FormEvent) {
    event.preventDefault();
    if (signInPending) return;
    setSignInPending(true);
    setOtpState({ error: null, step: "verify_email" });

    try {
      const result = await postAuth({
        action: "signIn",
        email,
        password,
      });

      if (result.redirectTo) {
        window.location.assign(result.redirectTo);
        return;
      }

      setSignInState(result);
      if (result.step === "verify_email") {
        setOtpToken("");
        setView("verify_email");
      }
    } catch {
      setSignInState({
        error: "Could not reach the server. Please try again.",
        step: "credentials",
        email,
      });
    } finally {
      setSignInPending(false);
    }
  }

  async function handleVerifyOtp(event: React.FormEvent) {
    event.preventDefault();
    if (otpPending) return;
    setOtpPending(true);

    try {
      const result = await postAuth({
        action: "verifyEmailOtp",
        email: activeEmail,
        token: otpToken,
      });

      if (result.redirectTo) {
        window.location.assign(result.redirectTo);
        return;
      }

      setOtpState(result);
      if (result.step === "credentials") {
        setSignInState(result);
        setView("credentials");
      }
    } catch {
      setOtpState({
        error: "Could not verify the code. Please try again.",
        step: "verify_email",
        email: activeEmail,
      });
    } finally {
      setOtpPending(false);
    }
  }

  async function handleResend() {
    if (resending) return;
    setResending(true);

    try {
      const result = await postAuth({
        action: "resendEmailOtp",
        email: activeEmail,
      });
      setOtpState(result);
      if (result.step === "credentials") {
        setSignInState(result);
        setView("credentials");
      }
    } catch {
      setOtpState({
        error: "Could not resend the approval email.",
        step: "verify_email",
        email: activeEmail,
      });
    } finally {
      setResending(false);
    }
  }

  async function handleForgot(event: React.FormEvent) {
    event.preventDefault();
    if (forgotPending) return;
    setForgotPending(true);
    setRecoveryOtpState({ error: null, email });

    try {
      const result = await postAuth({
        action: "forgotPassword",
        email,
      });
      setForgotState(result);
    } catch {
      setForgotState({
        error: "Could not send password reset email.",
        email,
      });
    } finally {
      setForgotPending(false);
    }
  }

  async function handleRecoveryOtp(event: React.FormEvent) {
    event.preventDefault();
    if (recoveryOtpPending) return;
    setRecoveryOtpPending(true);

    try {
      const result = await postAuth({
        action: "verifyRecoveryOtp",
        email: forgotState.email || email,
        token: recoveryToken,
      });

      if (result.redirectTo) {
        window.location.assign(result.redirectTo);
        return;
      }

      setRecoveryOtpState(result);
    } catch {
      setRecoveryOtpState({
        error: "Could not verify recovery code.",
        step: "forgot_sent",
        email,
      });
    } finally {
      setRecoveryOtpPending(false);
    }
  }

  if (view === "verify_email") {
    const verifyError = otpState.error
      ? (messages[otpState.error] ?? otpState.error)
      : null;
    const notice = otpState.message ?? signInState.message;

    return (
      <div key="verify_email" className="mt-8 space-y-5">
        {notice ? (
          <p className="border border-line bg-paper px-4 py-3 text-sm leading-relaxed text-ink">
            {notice}
          </p>
        ) : null}

        {verifyError ? (
          <p
            role="alert"
            className="border border-accent/40 bg-accent-soft px-4 py-3 text-sm text-ink"
          >
            {verifyError}
          </p>
        ) : null}

        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div>
            <label htmlFor="otp-code" className="field-label">
              Approval code
            </label>
            <input
              id="otp-code"
              name="token"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              value={otpToken}
              onChange={(e) => setOtpToken(e.target.value)}
              className="field font-mono tracking-[0.25em]"
              placeholder="123456"
            />
          </div>

          <button
            type="submit"
            disabled={otpPending}
            className="btn btn-primary w-full disabled:cursor-wait disabled:opacity-60"
          >
            {otpPending ? "Verifying…" : "Approve & open dashboard"}
          </button>
        </form>

        <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
          <button
            type="button"
            disabled={resending}
            onClick={() => void handleResend()}
            className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-muted hover:text-ink disabled:opacity-50"
          >
            {resending ? "Sending…" : "Resend email"}
          </button>

          <button
            type="button"
            onClick={() => {
              setOtpState({ error: null, step: "verify_email" });
              setView("credentials");
            }}
            className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-muted hover:text-ink"
          >
            ← Back
          </button>
        </div>
      </div>
    );
  }

  if (view === "forgot") {
    const forgotError = forgotState.error
      ? (messages[forgotState.error] ?? forgotState.error)
      : null;
    const recoveryOtpError = recoveryOtpState.error
      ? (messages[recoveryOtpState.error] ?? recoveryOtpState.error)
      : null;

    return (
      <div key="forgot" className="mt-8 space-y-5">
        <form onSubmit={handleForgot} className="space-y-5">
          {forgotState.message ? (
            <p className="border border-line bg-paper px-4 py-3 text-sm leading-relaxed text-ink">
              {forgotState.message}
            </p>
          ) : null}

          {forgotError ? (
            <p
              role="alert"
              className="border border-accent/40 bg-accent-soft px-4 py-3 text-sm text-ink"
            >
              {forgotError}
            </p>
          ) : null}

          <div>
            <label htmlFor="reset-email" className="field-label">
              Admin email
            </label>
            <input
              id="reset-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
              placeholder="oh3032013@gmail.com"
            />
          </div>

          <button
            type="submit"
            disabled={forgotPending}
            className="btn btn-primary w-full disabled:cursor-wait disabled:opacity-60"
          >
            {forgotPending ? "Sending link…" : "Send password reset email"}
          </button>
        </form>

        {forgotState.step === "forgot_sent" ? (
          <form
            onSubmit={handleRecoveryOtp}
            className="space-y-4 border-t border-line pt-5"
          >
            {recoveryOtpError ? (
              <p
                role="alert"
                className="border border-accent/40 bg-accent-soft px-4 py-3 text-sm text-ink"
              >
                {recoveryOtpError}
              </p>
            ) : null}

            <div>
              <label htmlFor="recovery-token" className="field-label">
                Or enter 6-digit recovery code (if included in email)
              </label>
              <input
                id="recovery-token"
                name="token"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                value={recoveryToken}
                onChange={(e) => setRecoveryToken(e.target.value)}
                className="field font-mono tracking-[0.25em]"
                placeholder="123456"
              />
            </div>

            <button
              type="submit"
              disabled={recoveryOtpPending}
              className="btn btn-ghost w-full disabled:cursor-wait disabled:opacity-60"
            >
              {recoveryOtpPending ? "Verifying code…" : "Verify recovery code"}
            </button>
          </form>
        ) : null}

        <div className="border-t border-line pt-4 text-center">
          <button
            type="button"
            onClick={() => setView("credentials")}
            className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-muted hover:text-ink"
          >
            ← Back to sign in
          </button>
        </div>
      </div>
    );
  }

  const error = signInState.error
    ? (messages[signInState.error] ?? signInState.error)
    : null;

  return (
    <form key="credentials" onSubmit={handleSignIn} className="mt-8 space-y-5">
      {error ? (
        <p
          role="alert"
          className="border border-accent/40 bg-accent-soft px-4 py-3 text-sm text-ink"
        >
          {error}
        </p>
      ) : null}

      <div>
        <label htmlFor="email" className="field-label">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="field"
          placeholder="oh3032013@gmail.com"
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="password" className="field-label mb-0">
            Password
          </label>
          <button
            type="button"
            onClick={() => setView("forgot")}
            className="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted underline underline-offset-4 hover:text-ink"
          >
            Forgot password?
          </button>
        </div>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="field mt-2"
          placeholder="••••••••"
        />
      </div>

      <button
        type="submit"
        disabled={signInPending}
        className="btn btn-primary w-full disabled:cursor-wait disabled:opacity-60"
      >
        {signInPending ? "Checking & sending email…" : "Sign in"}
      </button>
    </form>
  );
}

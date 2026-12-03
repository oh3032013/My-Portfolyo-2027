"use client";

import { useActionState } from "react";

import { signInAction } from "@/app/admin/actions";
import type { AuthState } from "@/lib/admin-types";

const messages: Record<string, string> = {
  not_configured:
    "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
  required: "Enter your email and password.",
  invalid_credentials: "That email and password combination is not valid.",
  not_admin:
    "This account is not on the admin list. Add it to public.admin_users first.",
};

export function LoginForm({ initialError }: { initialError?: string }) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    signInAction,
    { error: initialError ?? null },
  );

  const error = state.error ? (messages[state.error] ?? state.error) : null;

  return (
    <form action={formAction} className="mt-8 space-y-5">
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
          className="field"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="field-label">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="field"
          placeholder="••••••••"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary w-full disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

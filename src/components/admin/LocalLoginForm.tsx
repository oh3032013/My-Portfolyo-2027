"use client";

import { useActionState } from "react";

import { localSignInAction } from "@/app/admin/actions";
import type { AuthState } from "@/lib/admin-types";

export function LocalLoginForm({
  hasPasscode,
  defaultEmail = "oh3032013@gmail.com",
}: {
  hasPasscode: boolean;
  defaultEmail?: string;
}) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    localSignInAction,
    { error: null },
  );

  return (
    <form action={formAction} className="mt-6 space-y-5">
      <div className="border border-line-strong bg-paper px-4 py-3 text-xs leading-relaxed text-ink-soft">
        {hasPasscode
          ? "Running in local Studio mode. Enter your Studio passcode to continue."
          : "First-run setup: choose a Studio passcode (min 4 characters) to unlock the CMS in preview mode."}
      </div>

      {state.error ? (
        <p
          role="alert"
          className="border border-accent/40 bg-accent-soft px-4 py-3 text-sm text-ink"
        >
          {state.error}
        </p>
      ) : null}

      <div>
        <label htmlFor="local-email" className="field-label">
          Owner email
        </label>
        <input
          id="local-email"
          name="email"
          type="email"
          defaultValue={defaultEmail}
          className="field"
        />
      </div>

      <div>
        <label htmlFor="local-passcode" className="field-label">
          {hasPasscode ? "Studio passcode" : "Create Studio passcode"}
        </label>
        <input
          id="local-passcode"
          name="passcode"
          type="password"
          autoComplete={hasPasscode ? "current-password" : "new-password"}
          required
          minLength={4}
          className="field"
          placeholder="••••"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary w-full disabled:cursor-wait disabled:opacity-60"
      >
        {pending
          ? "Opening Studio…"
          : hasPasscode
            ? "Unlock Studio"
            : "Set passcode & open Studio"}
      </button>
    </form>
  );
}

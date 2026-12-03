"use client";

import { useState } from "react";

import type { AuthState } from "@/lib/admin-types";

export function ResetPasswordForm({ email }: { email?: string }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [state, setState] = useState<AuthState>({ error: null });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setState({ error: null });

    try {
      const response = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "updatePassword",
          password,
          confirmPassword,
        }),
      });
      const result = (await response.json()) as AuthState & {
        redirectTo?: string;
      };

      if (result.redirectTo) {
        window.location.assign(result.redirectTo);
        return;
      }

      setState(result);
    } catch {
      setState({ error: "Could not update password. Please try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      {email ? (
        <p className="border border-line bg-paper px-3.5 py-2.5 font-mono text-xs text-muted">
          Account: <span className="text-ink">{email}</span>
        </p>
      ) : null}

      {state.error ? (
        <p
          role="alert"
          className="border border-accent/40 bg-accent-soft px-4 py-3 text-sm text-ink"
        >
          {state.error}
        </p>
      ) : null}

      <div>
        <label htmlFor="new-password" className="field-label">
          New password
        </label>
        <input
          id="new-password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="field"
          placeholder="At least 8 characters"
        />
      </div>

      <div>
        <label htmlFor="confirm-password" className="field-label">
          Confirm new password
        </label>
        <input
          id="confirm-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="field"
          placeholder="Repeat password"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary w-full disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Saving password…" : "Update password & enter"}
      </button>
    </form>
  );
}

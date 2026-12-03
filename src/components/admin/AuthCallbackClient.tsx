"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function AuthCallbackClient() {
  const [status, setStatus] = useState("Verifying email approval…");

  useEffect(() => {
    let active = true;

    async function handleCallback() {
      const search = new URLSearchParams(window.location.search);
      const rawHash = window.location.hash.startsWith("#")
        ? window.location.hash.slice(1)
        : window.location.hash;
      const hash = new URLSearchParams(rawHash);

      const errorCode = search.get("error_code") ?? hash.get("error_code");
      const errorParam = search.get("error") ?? hash.get("error");

      if (errorCode === "otp_expired") {
        window.location.replace("/admin/login?error=otp_expired");
        return;
      }

      if (errorParam || errorCode) {
        window.location.replace("/admin/login?error=auth_callback_failed");
        return;
      }

      const accessToken = hash.get("access_token") ?? undefined;
      const refreshToken = hash.get("refresh_token") ?? undefined;
      const code = search.get("code") ?? undefined;
      const tokenHash = search.get("token_hash") ?? undefined;
      const type = hash.get("type") ?? search.get("type") ?? undefined;
      const next = search.get("next") ?? undefined;

      if (!accessToken && !code && !tokenHash) {
        window.location.replace("/admin/login?error=auth_callback_failed");
        return;
      }

      try {
        const response = await fetch("/api/admin/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "completeCallback",
            accessToken,
            refreshToken,
            code,
            tokenHash,
            type,
            next,
          }),
        });

        const result = (await response.json()) as
          | { ok: true; redirectTo: string }
          | { ok: false; errorCode: string };

        if (!active) return;

        if (!result.ok) {
          window.location.replace(
            `/admin/login?error=${encodeURIComponent(result.errorCode)}`,
          );
          return;
        }

        setStatus("Verified. Opening dashboard…");
        window.location.replace(result.redirectTo);
      } catch {
        if (!active) return;
        window.location.replace("/admin/login?error=auth_callback_failed");
      }
    }

    void handleCallback();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mt-6 space-y-4">
      <p className="text-sm text-muted">{status}</p>
      <Link
        href="/admin/login"
        className="inline-block font-mono text-[0.68rem] uppercase tracking-[0.16em] text-muted underline underline-offset-4 hover:text-ink"
      >
        Back to sign in
      </Link>
    </div>
  );
}

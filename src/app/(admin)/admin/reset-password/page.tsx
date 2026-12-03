import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ResetPasswordForm } from "@/components/admin/ResetPasswordForm";
import { getAdminContext } from "@/lib/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reset password",
};

export default async function ResetPasswordPage() {
  const { configured, user, isAdmin } = await getAdminContext();

  if (!configured || !user) {
    redirect("/admin/login?error=auth_callback_failed");
  }

  if (!isAdmin) {
    redirect("/admin/login?error=not_admin");
  }

  return (
    <main className="grid min-h-dvh place-items-center px-5 py-16">
      <div className="w-full max-w-sm">
        <Link
          href="/admin/login"
          className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-muted hover:text-ink"
        >
          ← Back to sign in
        </Link>

        <div className="mt-8 border border-line bg-surface p-7">
          <p className="kicker">Password recovery</p>
          <h1 className="mt-3 font-display text-4xl leading-none">
            New password.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Choose a new password for your admin account to finish recovery.
          </p>

          <ResetPasswordForm email={user.email} />
        </div>
      </div>
    </main>
  );
}

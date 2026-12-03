import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { LocalLoginForm } from "@/components/admin/LocalLoginForm";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdminContext } from "@/lib/admin";
import { hasConfiguredPasscode } from "@/lib/local-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
};

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;
  const { configured, user, isAdmin } = await getAdminContext();

  if (user && isAdmin) {
    redirect("/admin");
  }

  let initialError = error;
  if (configured && user && !isAdmin) initialError = "not_admin";

  const ownerEmail = process.env.ADMIN_EMAIL ?? "oh3032013@gmail.com";

  return (
    <main className="grid min-h-dvh place-items-center px-5 py-16">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-muted hover:text-ink"
        >
          ← Back to site
        </Link>

        <div className="mt-8 border border-line bg-surface p-7">
          <p className="kicker">Studio admin</p>
          <h1 className="mt-3 font-display text-4xl leading-none">
            Sign in.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {configured
              ? "Owner-only access with password check and email approval via Supabase Auth."
              : "Preview CMS mode is active. Connect Supabase env vars later for persistent cloud storage."}
          </p>

          {!configured ? (
            <LocalLoginForm
              hasPasscode={hasConfiguredPasscode()}
              defaultEmail={ownerEmail}
            />
          ) : (
            <LoginForm
              initialError={initialError}
              defaultEmail={ownerEmail}
            />
          )}
        </div>

        <p className="mt-5 text-center font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted">
          {configured
            ? "Owner access only · RLS enforced"
            : "Local preview mode · Signed session"}
        </p>
      </div>
    </main>
  );
}

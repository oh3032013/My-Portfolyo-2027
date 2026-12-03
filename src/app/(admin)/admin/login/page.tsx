import type { Metadata } from "next";
import Link from "next/link";

import { LoginForm } from "@/components/admin/LoginForm";
import { getAdminContext } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Sign in",
};

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;
  const { configured, user, isAdmin } = await getAdminContext();

  let initialError = error;
  if (configured && user && !isAdmin) initialError = "not_admin";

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
            One account, owner-only access. Sessions are handled by Supabase
            Auth.
          </p>

          {!configured ? (
            <p className="mt-6 border border-accent/40 bg-accent-soft px-4 py-3 text-sm text-ink">
              Supabase is not configured. Add the project URL and anon key to{" "}
              <code className="font-mono text-xs">.env.local</code>, then run
              the migration and seed an admin user.
            </p>
          ) : (
            <LoginForm initialError={initialError} />
          )}
        </div>

        <p className="mt-5 text-center font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted">
          Owner access only · RLS enforced
        </p>
      </div>
    </main>
  );
}

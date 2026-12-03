"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, LogOut, Menu, X } from "lucide-react";

import { signOutAction } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminThemeToggle } from "@/components/admin/AdminThemeToggle";

type AdminShellProps = {
  userEmail?: string;
  mode?: "supabase" | "local";
  children: React.ReactNode;
};

export function AdminShell({
  userEmail,
  mode = "supabase",
  children,
}: AdminShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-paper text-ink lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="hidden border-e border-line bg-surface lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="border-b border-line px-6 py-5">
            <Link
              href="/admin"
              className="font-display text-2xl tracking-tight text-ink"
            >
              Studio CMS
            </Link>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              {mode === "local" ? "Local Preview Mode" : "Portfolio Manager"}
            </p>
          </div>
          <div className="p-4">
            <AdminNav />
          </div>
        </div>

        <div className="border-t border-line p-5">
          {userEmail ? (
            <p className="truncate font-mono text-[11px] text-muted" title={userEmail}>
              {userEmail}
            </p>
          ) : null}
          {mode === "local" ? (
            <p className="mt-1 font-mono text-[10px] text-muted">
              In-memory until Supabase is wired
            </p>
          ) : null}
          <form action={signOutAction} className="mt-3">
            <button
              type="submit"
              className="btn btn-ghost w-full justify-start text-xs"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-line bg-paper/95 px-5 py-3.5 backdrop-blur-sm lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileOpen}
              className="grid h-9 w-9 place-items-center border border-line text-ink lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" aria-hidden />
              ) : (
                <Menu className="h-4 w-4" aria-hidden />
              )}
            </button>
            <span className="font-display text-lg lg:hidden">Studio CMS</span>
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-muted lg:inline">
              Content &amp; Translations
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="btn btn-ghost min-h-[2.25rem] px-3 py-1.5 text-[11px] whitespace-nowrap shrink-0"
            >
              View site
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <AdminThemeToggle />
          </div>
        </header>

        {mobileOpen ? (
          <div
            className="border-b border-line bg-surface px-4 py-4 lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <AdminNav />
            <div className="mt-4 border-t border-line pt-4">
              {userEmail ? (
                <p className="mb-2 truncate font-mono text-[11px] text-muted">
                  {userEmail}
                </p>
              ) : null}
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="btn btn-ghost w-full justify-start text-xs"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden />
                  Sign out
                </button>
              </form>
            </div>
          </div>
        ) : null}

        <main className="flex-1 px-5 py-7 lg:px-8 lg:py-9">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

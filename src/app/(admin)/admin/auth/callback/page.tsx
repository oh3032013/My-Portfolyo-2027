import type { Metadata } from "next";

import { AuthCallbackClient } from "@/components/admin/AuthCallbackClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Verifying sign in",
};

export default function AdminAuthCallbackPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-16">
      <div className="w-full max-w-sm border border-line bg-surface p-7">
        <p className="kicker">Studio admin</p>
        <h1 className="mt-3 font-display text-4xl leading-none">
          Confirming.
        </h1>
        <AuthCallbackClient />
      </div>
    </main>
  );
}

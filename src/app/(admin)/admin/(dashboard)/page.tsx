import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { getAdminOverview } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "Overview",
};

export default async function AdminOverviewPage() {
  const overview = await getAdminOverview();

  const stats = [
    {
      label: "Projects",
      value: overview.totalProjects,
      sub: `${overview.publishedProjects} published · ${overview.featuredProjects} featured`,
      href: "/admin/projects",
    },
    {
      label: "Certifications",
      value: overview.totalCertifications,
      sub: `${overview.selectedCertifications} selected on home`,
      href: "/admin/certifications",
    },
    {
      label: "Events",
      value: overview.totalEvents,
      sub: "Talks, workshops & attendance",
      href: "/admin/events",
    },
    {
      label: "Messages",
      value: overview.newMessages,
      sub: `${overview.totalMessages} total archived`,
      href: "/admin/messages",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="kicker">Studio CMS</p>
          <h1 className="mt-2 font-display text-4xl leading-none">Overview</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/admin/settings" className="btn btn-ghost">
            Edit website
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
          <Link href="/admin/projects" className="btn btn-primary">
            Manage projects
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      </div>

      {!overview.schemaReady ? (
        <div
          role="status"
          className="border border-accent/40 bg-accent-soft px-5 py-4 text-sm leading-relaxed text-ink"
        >
          Supabase is connected, but the CMS tables were not found yet. Run{" "}
          <code className="font-mono text-xs">
            supabase/migrations/0001_init.sql
          </code>{" "}
          in your Supabase SQL Editor, then add your Auth user ID to{" "}
          <code className="font-mono text-xs">public.admin_users</code>.
        </div>
      ) : null}

      <dl className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group bg-surface p-5 transition-colors hover:bg-paper"
          >
            <dt className="kicker flex items-center justify-between">
              <span>{stat.label}</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                aria-hidden
              />
            </dt>
            <dd className="mt-3 font-display text-4xl leading-none tabular-nums">
              {stat.value}
            </dd>
            <p className="mt-2 font-mono text-[11px] text-muted">{stat.sub}</p>
          </Link>
        ))}
      </dl>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl">Recent inquiries</h2>
          <Link
            href="/admin/messages"
            className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted hover:text-ink"
          >
            Open inbox →
          </Link>
        </div>

        {overview.recentMessages.length === 0 ? (
          <div className="border border-line bg-surface p-8 text-sm text-muted">
            No archived contact messages yet.
          </div>
        ) : (
          <div className="overflow-x-auto border border-line bg-surface">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  <th className="px-4 py-3 font-medium">From</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {overview.recentMessages.map((msg) => (
                  <tr key={msg.id} className="hover:bg-paper/60">
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{msg.name}</p>
                      <p className="font-mono text-[11px] text-muted">
                        {msg.email}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs uppercase text-ink-soft">
                      {msg.project_type || "—"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs uppercase text-accent">
                      {msg.status}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-muted">
                      {new Date(msg.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        timeZone: "UTC",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, Check, Mail, RotateCcw } from "lucide-react";

import { updateMessageStatusAction } from "@/app/admin/actions";
import type { AdminMessage } from "@/lib/admin-types";

type StatusFilter = "all" | "new" | "read" | "archived";

const filters: StatusFilter[] = ["all", "new", "read", "archived"];

function formatTimestamp(iso: string, useLocalTime: boolean) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      ...(useLocalTime ? {} : { timeZone: "UTC" }),
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function MessagesInbox({
  initialMessages,
}: {
  initialMessages: AdminMessage[];
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<AdminMessage[]>(initialMessages);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const visible =
    filter === "all"
      ? messages
      : messages.filter((msg) => msg.status === filter);

  const counts = {
    all: messages.length,
    new: messages.filter((m) => m.status === "new").length,
    read: messages.filter((m) => m.status === "read").length,
    archived: messages.filter((m) => m.status === "archived").length,
  };

  async function setStatus(id: string, status: AdminMessage["status"]) {
    setPendingId(id);
    setError(null);

    try {
      const result = await updateMessageStatusAction(id, status);
      if (!result.ok) {
        setError(result.error);
        return;
      }

      setMessages((current) =>
        current.map((m) => (m.id === id ? { ...m, status } : m)),
      );
      router.refresh();
    } catch {
      setError("Failed to update message status.");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="kicker">Contact Inbox</p>
          <h1 className="mt-2 font-display text-4xl leading-none">Messages</h1>
        </div>

        <div
          role="tablist"
          aria-label="Filter messages by status"
          className="flex flex-wrap gap-1.5"
        >
          {filters.map((item) => {
            const active = filter === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(item)}
                className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] tabular-nums transition-colors ${
                  active
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-surface text-muted hover:border-line-strong hover:text-ink"
                }`}
              >
                {item} ({counts[item]})
              </button>
            );
          })}
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="border border-accent/50 bg-accent-soft px-4 py-3 text-sm text-ink"
        >
          {error}
        </p>
      ) : null}

      {visible.length === 0 ? (
        <div className="border border-line bg-surface p-10 text-center">
          <Mail className="mx-auto h-6 w-6 text-muted" aria-hidden />
          <p className="mt-4 font-display text-2xl">
            {filter === "all"
              ? "No contact messages yet."
              : `No ${filter} messages.`}
          </p>
          <p className="mt-2 text-sm text-muted">
            Submissions from the contact form are archived here when
            SUPABASE_SERVICE_ROLE_KEY is configured.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-line border border-line bg-surface">
          {visible.map((msg) => {
            const busy = pendingId === msg.id;

            return (
              <article key={msg.id} className="p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                        {msg.status}
                      </span>
                      <span className="text-line-strong" aria-hidden>
                        ·
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-muted">
                        {formatTimestamp(msg.created_at, mounted)}
                      </span>
                      {msg.project_type ? (
                        <>
                          <span className="text-line-strong" aria-hidden>
                            ·
                          </span>
                          <span className="font-mono text-[11px] uppercase text-ink-soft">
                            {msg.project_type}
                          </span>
                        </>
                      ) : null}
                      {msg.budget ? (
                        <>
                          <span className="text-line-strong" aria-hidden>
                            ·
                          </span>
                          <span className="font-mono text-[11px] text-ink-soft">
                            {msg.budget}
                          </span>
                        </>
                      ) : null}
                    </div>

                    <h2 className="mt-2 font-display text-2xl leading-snug text-ink">
                      {msg.name}
                    </h2>
                    <a
                      href={`mailto:${msg.email}`}
                      className="font-mono text-xs text-muted underline underline-offset-4 hover:text-accent"
                    >
                      {msg.email}
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {msg.status !== "read" ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void setStatus(msg.id, "read")}
                        className="btn btn-ghost min-h-[2.2rem] px-3 py-1 text-[10px]"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden />
                        Mark read
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void setStatus(msg.id, "new")}
                        className="btn btn-ghost min-h-[2.2rem] px-3 py-1 text-[10px]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                        Mark unread
                      </button>
                    )}

                    {msg.status !== "archived" ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void setStatus(msg.id, "archived")}
                        className="btn btn-ghost min-h-[2.2rem] px-3 py-1 text-[10px]"
                      >
                        <Archive className="h-3.5 w-3.5" aria-hidden />
                        Archive
                      </button>
                    ) : null}
                  </div>
                </div>

                <p className="mt-4 whitespace-pre-wrap border-t border-line pt-4 text-sm leading-relaxed text-ink-soft">
                  {msg.message}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

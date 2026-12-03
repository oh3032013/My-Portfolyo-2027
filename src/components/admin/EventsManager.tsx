"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Plus, Trash2 } from "lucide-react";

import { deleteEventAction, saveEventAction } from "@/app/admin/actions";
import { TranslateButton } from "@/components/admin/TranslateButton";
import type { AdminEvent } from "@/lib/admin-types";
import { localeMeta, locales, type EventRole, type Locale } from "@/types";

const roles: EventRole[] = ["speaker", "organizer", "attendee"];

function createEmptyEvent(): AdminEvent {
  const translations = Object.fromEntries(
    locales.map((loc) => [loc, { title: "", description: "" }]),
  ) as Record<Locale, { title: string; description?: string }>;

  return {
    eventDate: new Date().toISOString().slice(0, 10),
    role: "speaker",
    linkUrl: null,
    location: "",
    translations,
  };
}

function normalizeEvent(item: AdminEvent): AdminEvent {
  const translations = Object.fromEntries(
    locales.map((loc) => [
      loc,
      {
        title: item.translations[loc]?.title ?? "",
        description: item.translations[loc]?.description ?? "",
      },
    ]),
  ) as Record<Locale, { title: string; description?: string }>;

  return {
    ...item,
    eventDate:
      item.eventDate.length === 7 ? `${item.eventDate}-01` : item.eventDate,
    translations,
  };
}

export function EventsManager({
  initialEvents,
}: {
  initialEvents: AdminEvent[];
}) {
  const router = useRouter();
  const [events, setEvents] = useState<AdminEvent[]>(initialEvents);
  const [editing, setEditing] = useState<AdminEvent | null>(null);
  const [activeLocale, setActiveLocale] = useState<Locale>("en");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  function startCreate() {
    setEditing(createEmptyEvent());
    setActiveLocale("en");
    setConfirmDelete(false);
    setFeedback(null);
  }

  function startEdit(item: AdminEvent) {
    setEditing(normalizeEvent(item));
    setActiveLocale("en");
    setConfirmDelete(false);
    setFeedback(null);
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (!editing || saving) return;

    const missingLocales = locales.filter(
      (loc) => !editing.translations[loc]?.title?.trim(),
    );
    if (missingLocales.length > 0) {
      setFeedback({
        type: "error",
        text: `Title is required for all 10 locales (missing: ${missingLocales
          .map((l) => localeMeta[l].short)
          .join(", ")}). Use AI Translate to fill them automatically.`,
      });
      return;
    }

    setSaving(true);
    setFeedback(null);

    try {
      const result = await saveEventAction(editing);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }

      const savedId = result.id ?? editing.id;
      const savedItem = { ...editing, id: savedId };

      setEvents((current) => {
        const exists = current.some((e) => e.id === savedId);
        return exists
          ? current.map((e) => (e.id === savedId ? savedItem : e))
          : [savedItem, ...current];
      });
      setEditing(savedItem);
      setFeedback({ type: "success", text: "Event saved." });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Failed to save event." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!editing?.id || deleting) return;
    setDeleting(true);
    setFeedback(null);

    try {
      const result = await deleteEventAction(editing.id);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      setEvents((current) => current.filter((e) => e.id !== editing.id));
      setEditing(null);
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Failed to delete event." });
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  if (editing) {
    const currentTranslation = editing.translations[activeLocale] ?? {
      title: "",
      description: "",
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
          <div>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              All events
            </button>
            <h1 className="mt-2 font-display text-3xl leading-none">
              {editing.id
                ? editing.translations.en?.title || "Edit event"
                : "New event"}
            </h1>
          </div>

          {editing.id ? (
            <div className="flex items-center gap-2">
              {confirmDelete ? (
                <>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => void handleDelete()}
                    className="btn btn-accent min-h-[2.3rem] px-3 py-1.5 text-[11px]"
                  >
                    {deleting ? "Deleting…" : "Confirm delete"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="btn btn-ghost min-h-[2.3rem] px-3 py-1.5 text-[11px]"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="btn btn-ghost min-h-[2.3rem] px-3 py-1.5 text-[11px] text-accent"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  Delete
                </button>
              )}
            </div>
          ) : null}
        </div>

        <form onSubmit={handleSave} className="space-y-8">
          <section className="space-y-5 border border-line bg-surface p-6">
            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label htmlFor="ev-role" className="field-label">
                  Role
                </label>
                <select
                  id="ev-role"
                  value={editing.role}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      role: e.target.value as EventRole,
                    })
                  }
                  className="field"
                >
                  {roles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ev-date" className="field-label">
                  Event date
                </label>
                <input
                  id="ev-date"
                  type="date"
                  required
                  value={editing.eventDate}
                  onChange={(e) =>
                    setEditing({ ...editing, eventDate: e.target.value })
                  }
                  className="field tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="ev-location" className="field-label">
                  Location
                </label>
                <input
                  id="ev-location"
                  type="text"
                  value={editing.location ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, location: e.target.value })
                  }
                  placeholder="Cairo, Egypt"
                  className="field"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ev-link" className="field-label">
                Event / talk URL (optional)
              </label>
              <input
                id="ev-link"
                type="url"
                dir="ltr"
                value={editing.linkUrl ?? ""}
                onChange={(e) =>
                  setEditing({ ...editing, linkUrl: e.target.value || null })
                }
                placeholder="https://..."
                className="field"
              />
            </div>
          </section>

          <section className="space-y-5 border border-line bg-surface p-6">
            <div className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="kicker">Localized copy (10 languages)</p>
                <p className="mt-1 text-xs text-muted">
                  Speakers &amp; organizers display their description card on the
                  site; attendees render as a single clean line.
                </p>
              </div>

              <TranslateButton
                sourceLocale={activeLocale}
                translations={
                  editing.translations as Partial<
                    Record<Locale, { title: string; description: string }>
                  >
                }
                getSourceFields={(loc) => ({
                  title: editing.translations[loc]?.title ?? "",
                  description: editing.translations[loc]?.description ?? "",
                })}
                hasExistingContent={(val) => Boolean(val?.title?.trim())}
                context={`Tech conference or community event where the portfolio owner participated as ${editing.role}.`}
                onApply={(generated, overwrite) => {
                  setEditing((current) => {
                    if (!current) return current;
                    const next = { ...current.translations };
                    for (const [loc, val] of Object.entries(generated)) {
                      const key = loc as Locale;
                      if (!overwrite && next[key]?.title?.trim()) continue;
                      next[key] = {
                        title: String(val?.title ?? ""),
                        description: String(val?.description ?? ""),
                      };
                    }
                    return { ...current, translations: next };
                  });
                }}
              />
            </div>

            <div
              role="tablist"
              aria-label="Event languages"
              className="flex flex-wrap gap-1.5"
            >
              {locales.map((loc) => {
                const filled = Boolean(editing.translations[loc]?.title?.trim());
                const active = activeLocale === loc;

                return (
                  <button
                    key={loc}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveLocale(loc)}
                    className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                      active
                        ? "border-ink bg-ink text-paper"
                        : filled
                          ? "border-line-strong bg-paper text-ink hover:border-ink"
                          : "border-line bg-transparent text-muted hover:border-line-strong hover:text-ink"
                    }`}
                  >
                    {localeMeta[loc].short}
                    {!filled && !active ? " ·" : ""}
                  </button>
                );
              })}
            </div>

            <div className="space-y-5" dir={localeMeta[activeLocale].dir}>
              <div>
                <label htmlFor="ev-title" className="field-label">
                  Title ({localeMeta[activeLocale].native})
                </label>
                <input
                  id="ev-title"
                  type="text"
                  value={currentTranslation.title}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      translations: {
                        ...editing.translations,
                        [activeLocale]: {
                          ...currentTranslation,
                          title: e.target.value,
                        },
                      },
                    })
                  }
                  className="field"
                />
              </div>

              <div>
                <label htmlFor="ev-desc" className="field-label">
                  Description — optional ({localeMeta[activeLocale].native})
                </label>
                <textarea
                  id="ev-desc"
                  rows={3}
                  value={currentTranslation.description ?? ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      translations: {
                        ...editing.translations,
                        [activeLocale]: {
                          ...currentTranslation,
                          description: e.target.value,
                        },
                      },
                    })
                  }
                  className="field resize-y"
                />
              </div>
            </div>
          </section>

          {feedback ? (
            <p
              role={feedback.type === "error" ? "alert" : "status"}
              className={`border px-4 py-3 text-sm ${
                feedback.type === "error"
                  ? "border-accent/50 bg-accent-soft text-ink"
                  : "border-line-strong bg-surface text-ink"
              }`}
            >
              {feedback.text}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="btn btn-ghost"
            >
              Back to list
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                  Saving…
                </>
              ) : (
                "Save event"
              )}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="kicker">Speaking &amp; Community</p>
          <h1 className="mt-2 font-display text-4xl leading-none">Events</h1>
        </div>
        <button type="button" onClick={startCreate} className="btn btn-primary">
          <Plus className="h-3.5 w-3.5" aria-hidden />
          New event
        </button>
      </div>

      {events.length === 0 ? (
        <div className="border border-line bg-surface p-10 text-center">
          <p className="font-display text-2xl">No events recorded yet.</p>
          <p className="mt-2 text-sm text-muted">
            Log talks, workshops, organized meetups, and conferences attended.
          </p>
          <button
            type="button"
            onClick={startCreate}
            className="btn btn-primary mt-6"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
            Add event
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto border border-line bg-surface">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                <th className="px-4 py-3 font-medium">Event</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {events.map((ev) => (
                <tr
                  key={ev.id ?? ev.eventDate}
                  className="transition-colors hover:bg-paper/60"
                >
                  <td className="px-4 py-3 font-medium text-ink">
                    {ev.translations.en?.title ||
                      ev.translations.ar?.title ||
                      "Untitled"}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs uppercase tracking-[0.08em] text-ink-soft">
                    {ev.role}
                  </td>
                  <td className="px-4 py-3 text-ink-soft">
                    {ev.location || "—"}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-muted">
                    {ev.eventDate}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => startEdit(ev)}
                      className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink underline underline-offset-4 hover:text-accent"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

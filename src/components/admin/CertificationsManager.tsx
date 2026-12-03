"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Plus, Trash2 } from "lucide-react";

import {
  deleteCertificationAction,
  saveCertificationAction,
} from "@/app/admin/actions";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { TranslateButton } from "@/components/admin/TranslateButton";
import type { AdminCertification } from "@/lib/admin-types";
import { localeMeta, locales, type Locale } from "@/types";

function createEmptyCertification(order: number): AdminCertification {
  const translations = Object.fromEntries(
    locales.map((loc) => [loc, { title: "" }]),
  ) as Record<Locale, { title: string }>;

  return {
    issuer: "",
    issueDate: new Date().toISOString().slice(0, 10),
    credentialUrl: null,
    imageUrl: null,
    isSelected: true,
    sortOrder: order,
    translations,
  };
}

function normalizeCertification(cert: AdminCertification): AdminCertification {
  const translations = Object.fromEntries(
    locales.map((loc) => [loc, { title: cert.translations[loc]?.title ?? "" }]),
  ) as Record<Locale, { title: string }>;

  return {
    ...cert,
    issueDate:
      cert.issueDate.length === 7 ? `${cert.issueDate}-01` : cert.issueDate,
    translations,
  };
}

export function CertificationsManager({
  initialCertifications,
}: {
  initialCertifications: AdminCertification[];
}) {
  const router = useRouter();
  const [items, setItems] = useState<AdminCertification[]>(
    initialCertifications,
  );
  const [editing, setEditing] = useState<AdminCertification | null>(null);
  const [activeLocale, setActiveLocale] = useState<Locale>("en");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  function startCreate() {
    setEditing(createEmptyCertification(items.length + 1));
    setActiveLocale("en");
    setConfirmDelete(false);
    setFeedback(null);
  }

  function startEdit(cert: AdminCertification) {
    setEditing(normalizeCertification(cert));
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
      const result = await saveCertificationAction(editing);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }

      const savedId = result.id ?? editing.id;
      const savedItem = { ...editing, id: savedId };

      setItems((current) => {
        const exists = current.some((c) => c.id === savedId);
        return exists
          ? current.map((c) => (c.id === savedId ? savedItem : c))
          : [...current, savedItem];
      });
      setEditing(savedItem);
      setFeedback({ type: "success", text: "Certification saved." });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Failed to save certification." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!editing?.id || deleting) return;
    setDeleting(true);
    setFeedback(null);

    try {
      const result = await deleteCertificationAction(editing.id);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      setItems((current) => current.filter((c) => c.id !== editing.id));
      setEditing(null);
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Failed to delete certification." });
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  if (editing) {
    const currentTitle = editing.translations[activeLocale]?.title ?? "";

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
              All certifications
            </button>
            <h1 className="mt-2 font-display text-3xl leading-none">
              {editing.id
                ? editing.translations.en?.title || editing.issuer
                : "New certification"}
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
                <label htmlFor="cert-issuer" className="field-label">
                  Issuer
                </label>
                <input
                  id="cert-issuer"
                  type="text"
                  required
                  value={editing.issuer}
                  onChange={(e) =>
                    setEditing({ ...editing, issuer: e.target.value })
                  }
                  placeholder="Amazon Web Services"
                  className="field"
                />
              </div>

              <div>
                <label htmlFor="cert-date" className="field-label">
                  Issue date
                </label>
                <input
                  id="cert-date"
                  type="date"
                  required
                  value={editing.issueDate}
                  onChange={(e) =>
                    setEditing({ ...editing, issueDate: e.target.value })
                  }
                  className="field tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="cert-order" className="field-label">
                  Sort order
                </label>
                <input
                  id="cert-order"
                  type="number"
                  min={0}
                  max={9999}
                  value={editing.sortOrder}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      sortOrder: Number(e.target.value) || 0,
                    })
                  }
                  className="field tabular-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cert-url" className="field-label">
                Verification URL
              </label>
              <input
                id="cert-url"
                type="url"
                dir="ltr"
                value={editing.credentialUrl ?? ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    credentialUrl: e.target.value || null,
                  })
                }
                placeholder="https://coursera.org/verify/..."
                className="field"
              />
            </div>

            <MediaUploader
              label="Certificate badge / image (optional)"
              value={editing.imageUrl ?? ""}
              onChange={(url) =>
                setEditing({ ...editing, imageUrl: url || null })
              }
              folder="certifications"
              kind="image"
            />

            <label className="inline-flex cursor-pointer items-center gap-2.5 pt-2 text-sm">
              <input
                type="checkbox"
                checked={editing.isSelected}
                onChange={(e) =>
                  setEditing({ ...editing, isSelected: e.target.checked })
                }
                className="h-4 w-4 accent-[var(--accent)]"
              />
              Show in Selected Certifications on home page
            </label>
          </section>

          <section className="space-y-5 border border-line bg-surface p-6">
            <div className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="kicker">Localized title (10 languages)</p>
                <p className="mt-1 text-xs text-muted">
                  All 10 locales require a title before saving.
                </p>
              </div>

              <TranslateButton
                sourceLocale={activeLocale}
                translations={editing.translations}
                getSourceFields={(loc) => ({
                  title: editing.translations[loc]?.title ?? "",
                })}
                hasExistingContent={(val) => Boolean(val?.title?.trim())}
                context={`Professional certification issued by ${editing.issuer || "an organization"}.`}
                onApply={(generated, overwrite) => {
                  setEditing((current) => {
                    if (!current) return current;
                    const next = { ...current.translations };
                    for (const [loc, val] of Object.entries(generated)) {
                      const key = loc as Locale;
                      if (!overwrite && next[key]?.title?.trim()) continue;
                      next[key] = { title: String(val?.title ?? "") };
                    }
                    return { ...current, translations: next };
                  });
                }}
              />
            </div>

            <div
              role="tablist"
              aria-label="Certification languages"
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

            <div dir={localeMeta[activeLocale].dir}>
              <label htmlFor="cert-title" className="field-label">
                Title ({localeMeta[activeLocale].native})
              </label>
              <input
                id="cert-title"
                type="text"
                value={currentTitle}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    translations: {
                      ...editing.translations,
                      [activeLocale]: { title: e.target.value },
                    },
                  })
                }
                className="field"
              />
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
                "Save certification"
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
          <p className="kicker">Credentials</p>
          <h1 className="mt-2 font-display text-4xl leading-none">
            Certifications
          </h1>
        </div>
        <button type="button" onClick={startCreate} className="btn btn-primary">
          <Plus className="h-3.5 w-3.5" aria-hidden />
          New certification
        </button>
      </div>

      {items.length === 0 ? (
        <div className="border border-line bg-surface p-10 text-center">
          <p className="font-display text-2xl">No certifications yet.</p>
          <p className="mt-2 text-sm text-muted">
            Add your selected certificates to display them in the Credentials
            section.
          </p>
          <button
            type="button"
            onClick={startCreate}
            className="btn btn-primary mt-6"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
            Add certification
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto border border-line bg-surface">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Issuer</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Selected</th>
                <th className="px-4 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((cert) => (
                <tr
                  key={cert.id ?? cert.issuer}
                  className="transition-colors hover:bg-paper/60"
                >
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-muted">
                    {String(cert.sortOrder).padStart(2, "0")}
                  </td>
                  <td className="px-4 py-3 font-medium text-ink">
                    {cert.translations.en?.title ||
                      cert.translations.ar?.title ||
                      "Untitled"}
                  </td>
                  <td className="px-4 py-3 text-ink-soft">{cert.issuer}</td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-muted">
                    {cert.issueDate}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">
                    {cert.isSelected ? "Selected" : "Hidden"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => startEdit(cert)}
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

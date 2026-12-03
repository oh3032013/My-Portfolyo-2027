"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Plus, Trash2 } from "lucide-react";

import { deleteProjectAction, saveProjectAction } from "@/app/admin/actions";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { TranslateButton } from "@/components/admin/TranslateButton";
import { ProjectArtwork } from "@/components/ui/ProjectArtwork";
import type { AdminProject } from "@/lib/admin-types";
import {
  categories,
  localeMeta,
  locales,
  type ArtworkPattern,
  type ArtworkTheme,
  type Locale,
  type ProjectTranslation,
} from "@/types";

const themes: ArtworkTheme[] = ["clay", "moss", "sky", "sun", "ink", "rose"];
const patterns: ArtworkPattern[] = [
  "orbit",
  "grid",
  "stripes",
  "blocks",
  "wave",
  "type",
];

function createEmptyProject(order: number): AdminProject {
  const translations = Object.fromEntries(
    locales.map((loc) => [
      loc,
      {
        title: "",
        summary: "",
        description: [] as string[],
        role: "",
        client: "",
      },
    ]),
  ) as unknown as Record<Locale, ProjectTranslation>;

  return {
    slug: "",
    category: "web",
    featured: false,
    sortOrder: order,
    year: new Date().getFullYear(),
    techStack: [],
    thumbnailUrl: null,
    videoUrl: null,
    liveUrl: null,
    repoUrl: null,
    published: true,
    art: {
      theme: themes[order % themes.length],
      pattern: patterns[order % patterns.length],
      glyph: "·",
    },
    translations,
  };
}

function normalizeProject(project: AdminProject): AdminProject {
  const translations = Object.fromEntries(
    locales.map((loc) => {
      const existing = project.translations[loc];
      return [
        loc,
        {
          title: existing?.title ?? "",
          summary: existing?.summary ?? "",
          description: existing?.description ?? [],
          role: existing?.role ?? "",
          client: existing?.client ?? "",
        },
      ];
    }),
  ) as Record<Locale, ProjectTranslation>;

  return {
    ...project,
    translations,
  };
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function ProjectsManager({
  initialProjects,
}: {
  initialProjects: AdminProject[];
}) {
  const router = useRouter();
  const [projects, setProjects] = useState<AdminProject[]>(initialProjects);
  const [editing, setEditing] = useState<AdminProject | null>(null);
  const [activeLocale, setActiveLocale] = useState<Locale>("en");
  const [techInput, setTechInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  function startCreate() {
    const next = createEmptyProject(projects.length + 1);
    setEditing(next);
    setTechInput("");
    setActiveLocale("en");
    setConfirmDelete(false);
    setFeedback(null);
  }

  function startEdit(project: AdminProject) {
    const normalized = normalizeProject(project);
    setEditing(normalized);
    setTechInput(normalized.techStack.join(", "));
    setActiveLocale("en");
    setConfirmDelete(false);
    setFeedback(null);
  }

  function updateTranslation(
    locale: Locale,
    patch: Partial<ProjectTranslation>,
  ) {
    setEditing((current) => {
      if (!current) return current;
      const prev = current.translations[locale] ?? {
        title: "",
        summary: "",
        description: [],
        role: "",
        client: "",
      };
      return {
        ...current,
        translations: {
          ...current.translations,
          [locale]: { ...prev, ...patch },
        },
      };
    });
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (!editing || saving) return;

    setSaving(true);
    setFeedback(null);

    const parsedTech = techInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const payload: AdminProject = {
      ...editing,
      techStack: parsedTech,
    };

    try {
      const result = await saveProjectAction(payload);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }

      const savedId = result.id ?? editing.id;
      const savedProject = { ...payload, id: savedId };

      setProjects((current) => {
        const exists = current.some((p) => p.id === savedId);
        if (exists) {
          return current.map((p) => (p.id === savedId ? savedProject : p));
        }
        return [...current, savedProject];
      });
      setEditing(savedProject);
      setFeedback({ type: "success", text: "Project saved and published." });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Failed to save project." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!editing?.id || deleting) return;
    setDeleting(true);
    setFeedback(null);

    try {
      const result = await deleteProjectAction(editing.id);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      setProjects((current) => current.filter((p) => p.id !== editing.id));
      setEditing(null);
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Failed to delete project." });
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  if (editing) {
    const currentTranslation = editing.translations[activeLocale] ?? {
      title: "",
      summary: "",
      description: [],
      role: "",
      client: "",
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
              All projects
            </button>
            <h1 className="mt-2 font-display text-3xl leading-none">
              {editing.id
                ? editing.translations.en?.title || editing.slug || "Edit project"
                : "New project"}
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
          <section className="grid gap-6 border border-line bg-surface p-6 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="prj-slug" className="field-label">
                    Slug
                  </label>
                  <input
                    id="prj-slug"
                    type="text"
                    required
                    dir="ltr"
                    value={editing.slug}
                    onChange={(e) =>
                      setEditing({ ...editing, slug: e.target.value })
                    }
                    placeholder="sanad-ai"
                    className="field font-mono text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="prj-category" className="field-label">
                    Category
                  </label>
                  <select
                    id="prj-category"
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        category: e.target.value as AdminProject["category"],
                      })
                    }
                    className="field"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="prj-year" className="field-label">
                    Year
                  </label>
                  <input
                    id="prj-year"
                    type="number"
                    min={2000}
                    max={2100}
                    required
                    value={editing.year}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        year: Number(e.target.value) || new Date().getFullYear(),
                      })
                    }
                    className="field tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="prj-order" className="field-label">
                    Sort order
                  </label>
                  <input
                    id="prj-order"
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
                <label htmlFor="prj-tech" className="field-label">
                  Tech stack (comma-separated)
                </label>
                <input
                  id="prj-tech"
                  type="text"
                  dir="ltr"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  placeholder="Next.js, TypeScript, Supabase, Tailwind"
                  className="field"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-3">
                <div>
                  <label htmlFor="prj-live" className="field-label">
                    Live URL
                  </label>
                  <input
                    id="prj-live"
                    type="url"
                    dir="ltr"
                    value={editing.liveUrl ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, liveUrl: e.target.value || null })
                    }
                    placeholder="https://..."
                    className="field"
                  />
                </div>

                <div>
                  <label htmlFor="prj-repo" className="field-label">
                    Repository URL
                  </label>
                  <input
                    id="prj-repo"
                    type="url"
                    dir="ltr"
                    value={editing.repoUrl ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, repoUrl: e.target.value || null })
                    }
                    placeholder="https://github.com/..."
                    className="field"
                  />
                </div>

                <div>
                  <label htmlFor="prj-video" className="field-label">
                    Video URL (YouTube / Vimeo)
                  </label>
                  <input
                    id="prj-video"
                    type="url"
                    dir="ltr"
                    value={editing.videoUrl ?? ""}
                    onChange={(e) =>
                      setEditing({ ...editing, videoUrl: e.target.value || null })
                    }
                    placeholder="https://youtube.com/watch?v=..."
                    className="field"
                  />
                </div>
              </div>

              <MediaUploader
                label="Thumbnail image (optional — artwork cover used if empty)"
                value={editing.thumbnailUrl ?? ""}
                onChange={(url) =>
                  setEditing({ ...editing, thumbnailUrl: url || null })
                }
                folder="projects"
                kind="image"
              />

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={editing.published}
                    onChange={(e) =>
                      setEditing({ ...editing, published: e.target.checked })
                    }
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  Published on public site
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) =>
                      setEditing({ ...editing, featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  Featured on home page
                </label>
              </div>
            </div>

            <div className="space-y-4 border-t border-line pt-5 lg:col-span-4 lg:border-s lg:border-t-0 lg:ps-6 lg:pt-0">
              <p className="kicker">Fallback cover artwork</p>
              <div className="aspect-[4/3] w-full overflow-hidden border border-line">
                <ProjectArtwork
                  art={editing.art}
                  index={editing.sortOrder || 1}
                  year={editing.year}
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="art-theme" className="field-label">
                    Theme
                  </label>
                  <select
                    id="art-theme"
                    value={editing.art.theme}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        art: {
                          ...editing.art,
                          theme: e.target.value as ArtworkTheme,
                        },
                      })
                    }
                    className="field text-xs"
                  >
                    {themes.map((theme) => (
                      <option key={theme} value={theme}>
                        {theme}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="art-pattern" className="field-label">
                    Pattern
                  </label>
                  <select
                    id="art-pattern"
                    value={editing.art.pattern}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        art: {
                          ...editing.art,
                          pattern: e.target.value as ArtworkPattern,
                        },
                      })
                    }
                    className="field text-xs"
                  >
                    {patterns.map((pattern) => (
                      <option key={pattern} value={pattern}>
                        {pattern}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="art-glyph" className="field-label">
                    Glyph
                  </label>
                  <input
                    id="art-glyph"
                    type="text"
                    maxLength={8}
                    value={editing.art.glyph}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        art: { ...editing.art, glyph: e.target.value },
                      })
                    }
                    className="field text-center text-sm"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-5 border border-line bg-surface p-6">
            <div className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="kicker">Localized copy (10 languages)</p>
                <p className="mt-1 text-xs text-muted">
                  Write in any language first, then use AI Translate to populate
                  the remaining locales.
                </p>
              </div>

              <TranslateButton
                sourceLocale={activeLocale}
                translations={
                  editing.translations as Partial<
                    Record<
                      Locale,
                      {
                        title: string;
                        summary: string;
                        description: string[];
                        role: string;
                        client: string;
                      }
                    >
                  >
                }
                getSourceFields={(loc) => {
                  const t = editing.translations[loc];
                  return {
                    title: t?.title ?? "",
                    summary: t?.summary ?? "",
                    description: t?.description ?? [],
                    role: t?.role ?? "",
                    client: t?.client ?? "",
                  };
                }}
                hasExistingContent={(val) =>
                  Boolean(
                    val?.title?.trim() ||
                      val?.summary?.trim() ||
                      (val?.description?.length ?? 0) > 0,
                  )
                }
                context={`Portfolio case study in category "${editing.category}" (${editing.year}).`}
                onApply={(generated, overwrite) => {
                  setEditing((current) => {
                    if (!current) return current;
                    const next = { ...current.translations };
                    for (const [loc, val] of Object.entries(generated)) {
                      const localeKey = loc as Locale;
                      const existing = next[localeKey];
                      const hasContent = Boolean(
                        existing?.title?.trim() ||
                          existing?.summary?.trim() ||
                          (existing?.description?.length ?? 0) > 0,
                      );
                      if (!overwrite && hasContent) continue;
                      next[localeKey] = {
                        title: String(val?.title ?? ""),
                        summary: String(val?.summary ?? ""),
                        description: Array.isArray(val?.description)
                          ? val.description.map(String)
                          : [],
                        role: String(val?.role ?? ""),
                        client: String(val?.client ?? ""),
                      };
                    }
                    return { ...current, translations: next };
                  });
                }}
              />
            </div>

            <div
              role="tablist"
              aria-label="Project translation languages"
              className="flex flex-wrap gap-1.5"
            >
              {locales.map((loc) => {
                const tr = editing.translations[loc];
                const filled = Boolean(tr?.title?.trim());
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

            <div
              className="grid gap-5 pt-2"
              dir={localeMeta[activeLocale].dir}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="tr-title" className="field-label">
                    Title ({localeMeta[activeLocale].native})
                  </label>
                  <input
                    id="tr-title"
                    type="text"
                    value={currentTranslation.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      updateTranslation(activeLocale, { title });
                      if (!editing.id && activeLocale === "en" && !editing.slug) {
                        setEditing((curr) =>
                          curr ? { ...curr, slug: slugify(title) } : curr,
                        );
                      }
                    }}
                    className="field"
                  />
                </div>

                <div>
                  <label htmlFor="tr-role" className="field-label">
                    Role ({localeMeta[activeLocale].native})
                  </label>
                  <input
                    id="tr-role"
                    type="text"
                    value={currentTranslation.role ?? ""}
                    onChange={(e) =>
                      updateTranslation(activeLocale, { role: e.target.value })
                    }
                    className="field"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="tr-client" className="field-label">
                    Client / Type ({localeMeta[activeLocale].native})
                  </label>
                  <input
                    id="tr-client"
                    type="text"
                    value={currentTranslation.client ?? ""}
                    onChange={(e) =>
                      updateTranslation(activeLocale, { client: e.target.value })
                    }
                    className="field"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="tr-summary" className="field-label">
                  Summary ({localeMeta[activeLocale].native})
                </label>
                <textarea
                  id="tr-summary"
                  rows={2}
                  value={currentTranslation.summary}
                  onChange={(e) =>
                    updateTranslation(activeLocale, { summary: e.target.value })
                  }
                  className="field resize-y"
                />
              </div>

              <div>
                <label htmlFor="tr-description" className="field-label">
                  Case study paragraphs — separate paragraphs with a blank line (
                  {localeMeta[activeLocale].native})
                </label>
                <textarea
                  id="tr-description"
                  rows={6}
                  value={currentTranslation.description.join("\n\n")}
                  onChange={(e) =>
                    updateTranslation(activeLocale, {
                      description: e.target.value
                        .split(/\n\s*\n/)
                        .map((p) => p.trim())
                        .filter(Boolean),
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
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary"
            >
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                  Saving…
                </>
              ) : (
                "Save project"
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
          <p className="kicker">Archive &amp; Featured</p>
          <h1 className="mt-2 font-display text-4xl leading-none">Projects</h1>
        </div>
        <button type="button" onClick={startCreate} className="btn btn-primary">
          <Plus className="h-3.5 w-3.5" aria-hidden />
          New project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="border border-line bg-surface p-10 text-center">
          <p className="font-display text-2xl">No projects in Supabase yet.</p>
          <p className="mt-2 text-sm text-muted">
            The public site currently falls back to built-in sample projects
            until you add your first project here.
          </p>
          <button
            type="button"
            onClick={startCreate}
            className="btn btn-primary mt-6"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
            Create first project
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto border border-line bg-surface">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Year</th>
                <th className="px-4 py-3 font-medium">Visibility</th>
                <th className="px-4 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {projects.map((project) => {
                const title =
                  project.translations.en?.title ||
                  project.translations.ar?.title ||
                  project.slug;

                return (
                  <tr
                    key={project.id ?? project.slug}
                    className="transition-colors hover:bg-paper/60"
                  >
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-muted">
                      {String(project.sortOrder).padStart(2, "0")}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{title}</p>
                      <p className="font-mono text-[11px] text-muted">
                        /{project.slug}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs uppercase tracking-[0.08em] text-ink-soft">
                      {project.category}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-ink-soft">
                      {project.year}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted">
                      {project.published ? "Published" : "Draft"}
                      {project.featured ? " · Featured" : ""}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => startEdit(project)}
                        className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink underline underline-offset-4 hover:text-accent"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

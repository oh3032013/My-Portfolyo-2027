"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { SiteBrandPanel } from "@/components/admin/SiteBrandPanel";
import { SiteContactFooterPanel } from "@/components/admin/SiteContactFooterPanel";
import { SiteHeroNavPanel } from "@/components/admin/SiteHeroNavPanel";
import { SiteSectionsPanel } from "@/components/admin/SiteSectionsPanel";
import type { AdminSettings } from "@/lib/admin-types";
import {
  DEFAULT_BRAND_SETTINGS,
  DEFAULT_TOOLKIT,
  EMPTY_LOCALE_COPY,
} from "@/lib/site-defaults";
import { localeMeta, locales, type Locale } from "@/types";

type EditorTab = "brand" | "hero" | "sections" | "contact";

const tabs: Array<{ id: EditorTab; label: string }> = [
  { id: "brand", label: "Brand, Theme & Links" },
  { id: "hero", label: "Header, Hero & Marquee" },
  { id: "sections", label: "Work, About & Credentials" },
  { id: "contact", label: "Contact, Footer & SEO" },
];

function normalizeSettings(input: AdminSettings): AdminSettings {
  const heroTranslations = Object.fromEntries(
    locales.map((loc) => {
      const existing = input.heroTranslations[loc];
      return [
        loc,
        {
          eyebrow: existing?.eyebrow ?? "",
          titleTop: existing?.titleTop ?? "",
          titleMiddle: existing?.titleMiddle ?? "",
          titleAccent: existing?.titleAccent ?? "",
          description: existing?.description ?? "",
        },
      ];
    }),
  ) as AdminSettings["heroTranslations"];

  const aboutTranslations = Object.fromEntries(
    locales.map((loc) => {
      const existing = input.aboutTranslations[loc];
      return [
        loc,
        {
          kicker: existing?.kicker ?? "",
          title: existing?.title ?? "",
          body: existing?.body ?? [],
          quote: existing?.quote ?? "",
        },
      ];
    }),
  ) as AdminSettings["aboutTranslations"];

  const siteCopy = Object.fromEntries(
    locales.map((loc) => [
      loc,
      { ...EMPTY_LOCALE_COPY, ...(input.siteCopy?.[loc] ?? {}) },
    ]),
  ) as AdminSettings["siteCopy"];

  return {
    email: input.email,
    cvPdfUrl: input.cvPdfUrl ?? null,
    bookingUrl: input.bookingUrl ?? null,
    socialLinks: {
      github: input.socialLinks.github ?? "",
      linkedin: input.socialLinks.linkedin ?? "",
      youtube: input.socialLinks.youtube ?? "",
      whatsapp: input.socialLinks.whatsapp ?? "",
      x: input.socialLinks.x ?? "",
    },
    heroTranslations,
    aboutTranslations,
    brand: {
      ...DEFAULT_BRAND_SETTINGS,
      ...(input.brand ?? {}),
      visibility: {
        ...DEFAULT_BRAND_SETTINGS.visibility,
        ...(input.brand?.visibility ?? {}),
      },
      customSocials: input.brand?.customSocials ?? [],
    },
    toolkit: {
      build: input.toolkit?.build ?? [...DEFAULT_TOOLKIT.build],
      intelligence:
        input.toolkit?.intelligence ?? [...DEFAULT_TOOLKIT.intelligence],
      craft: input.toolkit?.craft ?? [...DEFAULT_TOOLKIT.craft],
    },
    siteCopy,
  };
}

export function SettingsEditor({
  initialSettings,
}: {
  initialSettings: AdminSettings;
}) {
  const router = useRouter();
  const [settings, setSettings] = useState<AdminSettings>(() =>
    normalizeSettings(initialSettings),
  );
  const [activeTab, setActiveTab] = useState<EditorTab>("brand");
  const [activeLocale, setActiveLocale] = useState<Locale>("en");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !result.ok) {
        setFeedback({
          type: "error",
          text: result.error || "Failed to save website settings.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: "All website changes saved and public pages updated.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while saving settings.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="kicker">Full Website Control</p>
          <h1 className="mt-2 font-display text-4xl leading-none">
            Site Editor &amp; Settings
          </h1>
          <p className="mt-2 text-xs text-muted">
            Customize brand identity, theme colors, section visibility, and
            every piece of website copy in 10 languages.
          </p>
        </div>
        <button type="submit" disabled={saving} className="btn btn-primary">
          {saving ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              Saving…
            </>
          ) : (
            "Save all changes"
          )}
        </button>
      </div>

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

      <div
        role="tablist"
        aria-label="Site editor sections"
        className="flex flex-wrap gap-2 border-b border-line pb-4"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                active
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab !== "brand" ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-surface px-4 py-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            Editing Language
          </span>
          <div
            role="tablist"
            aria-label="Content language"
            className="flex flex-wrap gap-1.5"
          >
            {locales.map((loc) => {
              const active = activeLocale === loc;
              return (
                <button
                  key={loc}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveLocale(loc)}
                  className={`border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? "border-accent bg-accent text-accent-ink"
                      : "border-line bg-paper text-ink-soft hover:border-ink hover:text-ink"
                  }`}
                >
                  {localeMeta[loc].short} · {localeMeta[loc].native}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {activeTab === "brand" ? (
        <SiteBrandPanel settings={settings} onChange={setSettings} />
      ) : null}

      {activeTab === "hero" ? (
        <SiteHeroNavPanel
          settings={settings}
          activeLocale={activeLocale}
          onChange={setSettings}
        />
      ) : null}

      {activeTab === "sections" ? (
        <SiteSectionsPanel
          settings={settings}
          activeLocale={activeLocale}
          onChange={setSettings}
        />
      ) : null}

      {activeTab === "contact" ? (
        <SiteContactFooterPanel
          settings={settings}
          activeLocale={activeLocale}
          onChange={setSettings}
        />
      ) : null}

      <div className="flex justify-end border-t border-line pt-4">
        <button type="submit" disabled={saving} className="btn btn-primary">
          {saving ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              Saving…
            </>
          ) : (
            "Save all changes"
          )}
        </button>
      </div>
    </form>
  );
}

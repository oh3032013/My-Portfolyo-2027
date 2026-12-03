"use client";

import { Plus, RotateCcw, Trash2 } from "lucide-react";

import { MediaUploader } from "@/components/admin/MediaUploader";
import type { AdminSettings } from "@/lib/admin-types";
import {
  ACCENT_PRESETS,
  DEFAULT_BRAND_SETTINGS,
  DEFAULT_TOOLKIT,
  PAPER_PRESETS,
} from "@/lib/site-defaults";

const sectionToggles: Array<{
  key: keyof AdminSettings["brand"]["visibility"];
  label: string;
  hint: string;
}> = [
  {
    key: "marquee",
    label: "Discipline Marquee",
    hint: "Scrolling ticker strip below the Hero",
  },
  {
    key: "featuredWork",
    label: "Selected Work Grid",
    hint: "Featured case studies showcase",
  },
  {
    key: "archive",
    label: "All Projects Archive",
    hint: "Filterable category archive on Home",
  },
  {
    key: "about",
    label: "About, Toolkit & Principles",
    hint: "Bio, quote, stack, and 4 principles",
  },
  {
    key: "credentials",
    label: "Credentials & Events",
    hint: "Certifications and talks timeline",
  },
  {
    key: "contact",
    label: "Contact Section & Form",
    hint: "Direct email, booking, and inquiry form",
  },
];

export function SiteBrandPanel({
  settings,
  onChange,
}: {
  settings: AdminSettings;
  onChange: (next: AdminSettings) => void;
}) {
  const { brand, toolkit, socialLinks } = settings;

  function updateBrand(patch: Partial<AdminSettings["brand"]>) {
    onChange({
      ...settings,
      brand: { ...brand, ...patch },
    });
  }

  function updateVisibility(
    key: keyof AdminSettings["brand"]["visibility"],
    value: boolean,
  ) {
    updateBrand({
      visibility: { ...brand.visibility, [key]: value },
    });
  }

  function addCustomSocial() {
    updateBrand({
      customSocials: [...brand.customSocials, { label: "", url: "" }],
    });
  }

  function updateCustomSocial(
    index: number,
    patch: Partial<{ label: string; url: string }>,
  ) {
    const next = brand.customSocials.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item,
    );
    updateBrand({ customSocials: next });
  }

  function removeCustomSocial(index: number) {
    updateBrand({
      customSocials: brand.customSocials.filter((_, idx) => idx !== index),
    });
  }

  function parseCsv(value: string) {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return (
    <div className="space-y-8">
      <section className="space-y-5 border border-line bg-surface p-6">
        <div>
          <p className="kicker">Brand Identity &amp; Layout Options</p>
          <p className="mt-1 text-xs text-muted">
            Controls your monogram badge, availability indicator, and homepage
            sections.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="brand-monogram" className="field-label">
              Monogram Badge (2–4 chars)
            </label>
            <input
              id="brand-monogram"
              type="text"
              maxLength={6}
              required
              dir="ltr"
              value={brand.monogram}
              onChange={(e) =>
                updateBrand({ monogram: e.target.value.toUpperCase() })
              }
              className="field font-mono"
            />
          </div>

          <label className="flex cursor-pointer items-start gap-3 border border-line bg-paper p-4">
            <input
              type="checkbox"
              checked={brand.showAvailability}
              onChange={(e) =>
                updateBrand({ showAvailability: e.target.checked })
              }
              className="mt-1 h-4 w-4 accent-accent"
            />
            <span>
              <span className="block text-sm text-ink">
                Show availability badge
              </span>
              <span className="mt-0.5 block text-xs text-muted">
                Sub-label under your name in the top bar
              </span>
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3 border border-line bg-paper p-4">
            <input
              type="checkbox"
              checked={brand.showHeroGrid}
              onChange={(e) => updateBrand({ showHeroGrid: e.target.checked })}
              className="mt-1 h-4 w-4 accent-accent"
            />
            <span>
              <span className="block text-sm text-ink">Hero subtle grid</span>
              <span className="mt-0.5 block text-xs text-muted">
                Editorial blueprint grid behind the headline
              </span>
            </span>
          </label>
        </div>
      </section>

      <section className="space-y-5 border border-line bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <p className="kicker">Theme Palette</p>
            <p className="mt-1 text-xs text-muted">
              Customize accent and background colors for both Light and Dark
              themes.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              updateBrand({
                accentLight: DEFAULT_BRAND_SETTINGS.accentLight,
                accentDark: DEFAULT_BRAND_SETTINGS.accentDark,
                paperLight: DEFAULT_BRAND_SETTINGS.paperLight,
                paperDark: DEFAULT_BRAND_SETTINGS.paperDark,
              })
            }
            className="btn btn-ghost min-h-[2.1rem] px-3 py-1 text-[10px]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden />
            Reset default colors
          </button>
        </div>

        <div className="space-y-3">
          <p className="field-label">Accent presets</p>
          <div className="flex flex-wrap gap-2">
            {ACCENT_PRESETS.map((preset) => {
              const selected =
                brand.accentLight.toLowerCase() === preset.light.toLowerCase();
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() =>
                    updateBrand({
                      accentLight: preset.light,
                      accentDark: preset.dark,
                    })
                  }
                  className={`inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                    selected
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-paper text-ink hover:border-line-strong"
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-black/15"
                    style={{ backgroundColor: preset.light }}
                    aria-hidden
                  />
                  {preset.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <p className="field-label">Background presets</p>
          <div className="flex flex-wrap gap-2">
            {PAPER_PRESETS.map((preset) => {
              const selected =
                brand.paperLight.toLowerCase() === preset.light.toLowerCase();
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() =>
                    updateBrand({
                      paperLight: preset.light,
                      paperDark: preset.dark,
                    })
                  }
                  className={`inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                    selected
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-paper text-ink hover:border-line-strong"
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-black/20"
                    style={{ backgroundColor: preset.light }}
                    aria-hidden
                  />
                  {preset.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 pt-2 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="color-accent-light" className="field-label">
              Accent (Light mode)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label="Accent light color picker"
                value={brand.accentLight}
                onChange={(e) => updateBrand({ accentLight: e.target.value })}
                className="h-9 w-11 cursor-pointer border border-line bg-transparent p-0.5"
              />
              <input
                id="color-accent-light"
                type="text"
                dir="ltr"
                value={brand.accentLight}
                onChange={(e) => updateBrand({ accentLight: e.target.value })}
                className="field font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <label htmlFor="color-accent-dark" className="field-label">
              Accent (Dark mode)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label="Accent dark color picker"
                value={brand.accentDark}
                onChange={(e) => updateBrand({ accentDark: e.target.value })}
                className="h-9 w-11 cursor-pointer border border-line bg-transparent p-0.5"
              />
              <input
                id="color-accent-dark"
                type="text"
                dir="ltr"
                value={brand.accentDark}
                onChange={(e) => updateBrand({ accentDark: e.target.value })}
                className="field font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <label htmlFor="color-paper-light" className="field-label">
              Background (Light mode)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label="Paper light color picker"
                value={brand.paperLight}
                onChange={(e) => updateBrand({ paperLight: e.target.value })}
                className="h-9 w-11 cursor-pointer border border-line bg-transparent p-0.5"
              />
              <input
                id="color-paper-light"
                type="text"
                dir="ltr"
                value={brand.paperLight}
                onChange={(e) => updateBrand({ paperLight: e.target.value })}
                className="field font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <label htmlFor="color-paper-dark" className="field-label">
              Background (Dark mode)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label="Paper dark color picker"
                value={brand.paperDark}
                onChange={(e) => updateBrand({ paperDark: e.target.value })}
                className="h-9 w-11 cursor-pointer border border-line bg-transparent p-0.5"
              />
              <input
                id="color-paper-dark"
                type="text"
                dir="ltr"
                value={brand.paperDark}
                onChange={(e) => updateBrand({ paperDark: e.target.value })}
                className="field font-mono text-xs"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-5 border border-line bg-surface p-6">
        <div>
          <p className="kicker">Homepage Section Visibility</p>
          <p className="mt-1 text-xs text-muted">
            Toggle any section on or off without deleting its content.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sectionToggles.map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-start gap-3 border border-line bg-paper p-4 transition-colors hover:border-line-strong"
            >
              <input
                type="checkbox"
                checked={brand.visibility[item.key]}
                onChange={(e) => updateVisibility(item.key, e.target.checked)}
                className="mt-1 h-4 w-4 accent-accent"
              />
              <span>
                <span className="block text-sm text-ink">{item.label}</span>
                <span className="mt-0.5 block text-xs text-muted">
                  {item.hint}
                </span>
              </span>
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-5 border border-line bg-surface p-6">
        <p className="kicker">Contact, Booking, CV &amp; Social Links</p>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="st-email" className="field-label">
              Contact email
            </label>
            <input
              id="st-email"
              type="email"
              required
              dir="ltr"
              value={settings.email}
              onChange={(e) => onChange({ ...settings, email: e.target.value })}
              className="field"
            />
          </div>

          <div>
            <label htmlFor="st-booking" className="field-label">
              Booking URL (Cal.com / Calendly)
            </label>
            <input
              id="st-booking"
              type="url"
              dir="ltr"
              value={settings.bookingUrl ?? ""}
              onChange={(e) =>
                onChange({
                  ...settings,
                  bookingUrl: e.target.value || null,
                })
              }
              placeholder="https://cal.com/..."
              className="field"
            />
          </div>
        </div>

        <MediaUploader
          label="CV / Resume PDF"
          value={settings.cvPdfUrl ?? ""}
          onChange={(url) => onChange({ ...settings, cvPdfUrl: url || null })}
          folder="cv"
          kind="pdf"
          placeholder="/cv/cv.pdf"
        />

        <div className="grid gap-5 pt-2 sm:grid-cols-2 lg:grid-cols-3">
          {(["github", "linkedin", "youtube", "whatsapp", "x"] as const).map(
            (network) => (
              <div key={network}>
                <label htmlFor={`social-${network}`} className="field-label">
                  {network}
                </label>
                <input
                  id={`social-${network}`}
                  type="url"
                  dir="ltr"
                  value={socialLinks[network] ?? ""}
                  onChange={(e) =>
                    onChange({
                      ...settings,
                      socialLinks: {
                        ...socialLinks,
                        [network]: e.target.value,
                      },
                    })
                  }
                  placeholder="https://..."
                  className="field"
                />
              </div>
            ),
          )}
        </div>

        <div className="border-t border-line pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="field-label mb-0">
                Extra / Custom Links (Instagram, Telegram, Behance, etc.)
              </p>
            </div>
            <button
              type="button"
              onClick={addCustomSocial}
              className="btn btn-ghost min-h-[2.1rem] px-3 py-1 text-[10px]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden />
              Add link
            </button>
          </div>

          {brand.customSocials.length > 0 ? (
            <div className="mt-4 space-y-3">
              {brand.customSocials.map((item, idx) => (
                <div
                  key={idx}
                  className="grid items-end gap-3 border border-line bg-paper p-3 sm:grid-cols-[12rem_1fr_auto]"
                >
                  <div>
                    <label
                      htmlFor={`custom-social-label-${idx}`}
                      className="field-label"
                    >
                      Platform label
                    </label>
                    <input
                      id={`custom-social-label-${idx}`}
                      type="text"
                      value={item.label}
                      onChange={(e) =>
                        updateCustomSocial(idx, { label: e.target.value })
                      }
                      placeholder="Instagram"
                      className="field"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`custom-social-url-${idx}`}
                      className="field-label"
                    >
                      URL
                    </label>
                    <input
                      id={`custom-social-url-${idx}`}
                      type="url"
                      dir="ltr"
                      value={item.url}
                      onChange={(e) =>
                        updateCustomSocial(idx, { url: e.target.value })
                      }
                      placeholder="https://..."
                      className="field"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCustomSocial(idx)}
                    aria-label="Remove link"
                    className="grid h-9 w-9 place-items-center border border-line text-muted transition-colors hover:border-accent hover:text-accent"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="space-y-5 border border-line bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <p className="kicker">About Toolkit Technologies</p>
            <p className="mt-1 text-xs text-muted">
              Comma-separated lists rendered in the 3 toolkit rows of the About
              section.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChange({ ...settings, toolkit: DEFAULT_TOOLKIT })}
            className="btn btn-ghost min-h-[2.1rem] px-3 py-1 text-[10px]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden />
            Reset toolkit
          </button>
        </div>

        <div className="grid gap-5">
          <div>
            <label htmlFor="tk-build" className="field-label">
              Group 1 (Build)
            </label>
            <input
              id="tk-build"
              type="text"
              dir="ltr"
              value={toolkit.build.join(", ")}
              onChange={(e) =>
                onChange({
                  ...settings,
                  toolkit: { ...toolkit, build: parseCsv(e.target.value) },
                })
              }
              className="field"
            />
          </div>

          <div>
            <label htmlFor="tk-intel" className="field-label">
              Group 2 (Intelligence)
            </label>
            <input
              id="tk-intel"
              type="text"
              dir="ltr"
              value={toolkit.intelligence.join(", ")}
              onChange={(e) =>
                onChange({
                  ...settings,
                  toolkit: {
                    ...toolkit,
                    intelligence: parseCsv(e.target.value),
                  },
                })
              }
              className="field"
            />
          </div>

          <div>
            <label htmlFor="tk-craft" className="field-label">
              Group 3 (Craft)
            </label>
            <input
              id="tk-craft"
              type="text"
              dir="ltr"
              value={toolkit.craft.join(", ")}
              onChange={(e) =>
                onChange({
                  ...settings,
                  toolkit: { ...toolkit, craft: parseCsv(e.target.value) },
                })
              }
              className="field"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

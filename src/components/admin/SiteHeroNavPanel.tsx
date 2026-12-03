"use client";

import { TranslateButton } from "@/components/admin/TranslateButton";
import type { AdminSettings } from "@/lib/admin-types";
import { EMPTY_LOCALE_COPY } from "@/lib/site-defaults";
import { localeMeta, type Locale, type SiteLocaleCopy } from "@/types";

export function SiteHeroNavPanel({
  settings,
  activeLocale,
  onChange,
}: {
  settings: AdminSettings;
  activeLocale: Locale;
  onChange: (next: AdminSettings) => void;
}) {
  const heroCopy = settings.heroTranslations[activeLocale] ?? {
    eyebrow: "",
    titleTop: "",
    titleMiddle: "",
    titleAccent: "",
    description: "",
  };

  const siteCopy = settings.siteCopy[activeLocale] ?? EMPTY_LOCALE_COPY;
  const dir = localeMeta[activeLocale].dir;
  const nativeName = localeMeta[activeLocale].native;

  function updateSiteCopy(patch: Partial<SiteLocaleCopy>) {
    onChange({
      ...settings,
      siteCopy: {
        ...settings.siteCopy,
        [activeLocale]: { ...siteCopy, ...patch },
      },
    });
  }

  function applySiteCopyFields(
    generated: Partial<Record<Locale, Record<string, string | string[]>>>,
    overwrite: boolean,
    keys: (keyof SiteLocaleCopy)[],
  ) {
    const nextSiteCopy = { ...settings.siteCopy };
    for (const [loc, val] of Object.entries(generated)) {
      const k = loc as Locale;
      const existing = nextSiteCopy[k] ?? EMPTY_LOCALE_COPY;
      const patched = { ...existing };
      for (const fieldKey of keys) {
        const currentVal = existing[fieldKey];
        const hasExisting = Array.isArray(currentVal)
          ? currentVal.length > 0
          : Boolean(typeof currentVal === "string" && currentVal.trim());
        if (!overwrite && hasExisting) continue;
        const incoming = val?.[fieldKey];
        if (fieldKey === "marqueeItems" && Array.isArray(incoming)) {
          patched.marqueeItems = incoming.map(String);
        } else if (typeof incoming === "string") {
          (patched as Record<string, unknown>)[fieldKey] = incoming;
        }
      }
      nextSiteCopy[k] = patched;
    }
    onChange({ ...settings, siteCopy: nextSiteCopy });
  }

  return (
    <div className="space-y-8" dir={dir}>
      <section className="space-y-5 border border-line bg-surface p-6">
        <div className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="kicker">Header, Owner Name &amp; Global Buttons</p>
            <p className="mt-1 text-xs text-muted">
              Brand name, availability badge, navigation items, and action
              buttons ({nativeName}).
            </p>
          </div>
          <TranslateButton
            sourceLocale={activeLocale}
            translations={settings.siteCopy}
            getSourceFields={(loc) => {
              const c = settings.siteCopy[loc] ?? EMPTY_LOCALE_COPY;
              return {
                siteName: c.siteName,
                availability: c.availability,
                navWork: c.navWork,
                navAbout: c.navAbout,
                navCredentials: c.navCredentials,
                navContact: c.navContact,
                startConversation: c.startConversation,
                viewWork: c.viewWork,
                viewAll: c.viewAll,
                downloadCv: c.downloadCv,
                scroll: c.scroll,
              };
            }}
            hasExistingContent={(val) => Boolean(val?.navWork?.trim())}
            context="Portfolio header navigation labels, owner display name, availability status, and CTA buttons."
            onApply={(generated, overwrite) =>
              applySiteCopyFields(generated, overwrite, [
                "siteName",
                "availability",
                "navWork",
                "navAbout",
                "navCredentials",
                "navContact",
                "startConversation",
                "viewWork",
                "viewAll",
                "downloadCv",
                "scroll",
              ])
            }
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="sc-site-name" className="field-label">
              Owner Display Name ({nativeName})
            </label>
            <input
              id="sc-site-name"
              type="text"
              value={siteCopy.siteName}
              onChange={(e) => updateSiteCopy({ siteName: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-availability" className="field-label">
              Availability Badge ({nativeName})
            </label>
            <input
              id="sc-availability"
              type="text"
              value={siteCopy.availability}
              onChange={(e) => updateSiteCopy({ availability: e.target.value })}
              className="field"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="sc-nav-work" className="field-label">
              Nav: Work
            </label>
            <input
              id="sc-nav-work"
              type="text"
              value={siteCopy.navWork}
              onChange={(e) => updateSiteCopy({ navWork: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-nav-about" className="field-label">
              Nav: About
            </label>
            <input
              id="sc-nav-about"
              type="text"
              value={siteCopy.navAbout}
              onChange={(e) => updateSiteCopy({ navAbout: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-nav-creds" className="field-label">
              Nav: Credentials
            </label>
            <input
              id="sc-nav-creds"
              type="text"
              value={siteCopy.navCredentials}
              onChange={(e) =>
                updateSiteCopy({ navCredentials: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-nav-contact" className="field-label">
              Nav: Contact
            </label>
            <input
              id="sc-nav-contact"
              type="text"
              value={siteCopy.navContact}
              onChange={(e) => updateSiteCopy({ navContact: e.target.value })}
              className="field"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="sc-cta-conv" className="field-label">
              Header CTA
            </label>
            <input
              id="sc-cta-conv"
              type="text"
              value={siteCopy.startConversation}
              onChange={(e) =>
                updateSiteCopy({ startConversation: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-cta-view-work" className="field-label">
              Hero Primary CTA
            </label>
            <input
              id="sc-cta-view-work"
              type="text"
              value={siteCopy.viewWork}
              onChange={(e) => updateSiteCopy({ viewWork: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-cta-cv" className="field-label">
              Download CV CTA
            </label>
            <input
              id="sc-cta-cv"
              type="text"
              value={siteCopy.downloadCv}
              onChange={(e) => updateSiteCopy({ downloadCv: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-cta-view-all" className="field-label">
              View All Work Link
            </label>
            <input
              id="sc-cta-view-all"
              type="text"
              value={siteCopy.viewAll}
              onChange={(e) => updateSiteCopy({ viewAll: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-cta-scroll" className="field-label">
              Scroll Label
            </label>
            <input
              id="sc-cta-scroll"
              type="text"
              value={siteCopy.scroll}
              onChange={(e) => updateSiteCopy({ scroll: e.target.value })}
              className="field"
            />
          </div>
        </div>
      </section>

      <section className="space-y-5 border border-line bg-surface p-6">
        <div className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="kicker">Hero Headline &amp; Bio</p>
            <p className="mt-1 text-xs text-muted">
              Large editorial headline and short introduction ({nativeName}).
            </p>
          </div>

          <TranslateButton
            sourceLocale={activeLocale}
            translations={settings.heroTranslations}
            getSourceFields={(loc) => ({
              eyebrow: settings.heroTranslations[loc]?.eyebrow ?? "",
              titleTop: settings.heroTranslations[loc]?.titleTop ?? "",
              titleMiddle: settings.heroTranslations[loc]?.titleMiddle ?? "",
              titleAccent: settings.heroTranslations[loc]?.titleAccent ?? "",
              description: settings.heroTranslations[loc]?.description ?? "",
            })}
            hasExistingContent={(val) =>
              Boolean(val?.titleTop?.trim() || val?.description?.trim())
            }
            context="Portfolio Hero section headline and short bio."
            onApply={(generated, overwrite) => {
              const next = { ...settings.heroTranslations };
              for (const [loc, val] of Object.entries(generated)) {
                const key = loc as Locale;
                const existing = next[key];
                const hasContent = Boolean(
                  existing?.titleTop?.trim() || existing?.description?.trim(),
                );
                if (!overwrite && hasContent) continue;
                next[key] = {
                  eyebrow: String(val?.eyebrow ?? ""),
                  titleTop: String(val?.titleTop ?? ""),
                  titleMiddle: String(val?.titleMiddle ?? ""),
                  titleAccent: String(val?.titleAccent ?? ""),
                  description: String(val?.description ?? ""),
                };
              }
              onChange({ ...settings, heroTranslations: next });
            }}
          />
        </div>

        <div className="grid gap-5">
          <div>
            <label htmlFor="hero-eyebrow" className="field-label">
              Eyebrow ({nativeName})
            </label>
            <input
              id="hero-eyebrow"
              type="text"
              value={heroCopy.eyebrow}
              onChange={(e) =>
                onChange({
                  ...settings,
                  heroTranslations: {
                    ...settings.heroTranslations,
                    [activeLocale]: { ...heroCopy, eyebrow: e.target.value },
                  },
                })
              }
              className="field"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label htmlFor="hero-top" className="field-label">
                Line 1
              </label>
              <input
                id="hero-top"
                type="text"
                value={heroCopy.titleTop}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    heroTranslations: {
                      ...settings.heroTranslations,
                      [activeLocale]: { ...heroCopy, titleTop: e.target.value },
                    },
                  })
                }
                className="field"
              />
            </div>

            <div>
              <label htmlFor="hero-mid" className="field-label">
                Line 2
              </label>
              <input
                id="hero-mid"
                type="text"
                value={heroCopy.titleMiddle}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    heroTranslations: {
                      ...settings.heroTranslations,
                      [activeLocale]: {
                        ...heroCopy,
                        titleMiddle: e.target.value,
                      },
                    },
                  })
                }
                className="field"
              />
            </div>

            <div>
              <label htmlFor="hero-acc" className="field-label">
                Line 3 (italic accent)
              </label>
              <input
                id="hero-acc"
                type="text"
                value={heroCopy.titleAccent}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    heroTranslations: {
                      ...settings.heroTranslations,
                      [activeLocale]: {
                        ...heroCopy,
                        titleAccent: e.target.value,
                      },
                    },
                  })
                }
                className="field"
              />
            </div>
          </div>

          <div>
            <label htmlFor="hero-desc" className="field-label">
              Description ({nativeName})
            </label>
            <textarea
              id="hero-desc"
              rows={3}
              value={heroCopy.description}
              onChange={(e) =>
                onChange({
                  ...settings,
                  heroTranslations: {
                    ...settings.heroTranslations,
                    [activeLocale]: {
                      ...heroCopy,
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

      <section className="space-y-5 border border-line bg-surface p-6">
        <div className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="kicker">Hero Info Cards, Stats &amp; Marquee</p>
            <p className="mt-1 text-xs text-muted">
              Location, focus, stack cards, 3 KPI numbers, and ticker items (
              {nativeName}).
            </p>
          </div>
          <TranslateButton
            sourceLocale={activeLocale}
            translations={settings.siteCopy}
            getSourceFields={(loc) => {
              const c = settings.siteCopy[loc] ?? EMPTY_LOCALE_COPY;
              return {
                heroIndexLabel: c.heroIndexLabel,
                heroLocationLabel: c.heroLocationLabel,
                heroLocationValue: c.heroLocationValue,
                heroFocusLabel: c.heroFocusLabel,
                heroFocusValue: c.heroFocusValue,
                heroStackLabel: c.heroStackLabel,
                heroStackValue: c.heroStackValue,
                stat1Label: c.stat1Label,
                stat1Value: c.stat1Value,
                stat2Label: c.stat2Label,
                stat2Value: c.stat2Value,
                stat3Label: c.stat3Label,
                stat3Value: c.stat3Value,
                marqueeItems: c.marqueeItems,
              };
            }}
            hasExistingContent={(val) => Boolean(val?.heroFocusValue?.trim())}
            context="Portfolio Hero info grid, 3 numerical stat labels, and scrolling marquee disciplines."
            onApply={(generated, overwrite) =>
              applySiteCopyFields(generated, overwrite, [
                "heroIndexLabel",
                "heroLocationLabel",
                "heroLocationValue",
                "heroFocusLabel",
                "heroFocusValue",
                "heroStackLabel",
                "heroStackValue",
                "stat1Label",
                "stat1Value",
                "stat2Label",
                "stat2Value",
                "stat3Label",
                "stat3Value",
                "marqueeItems",
              ])
            }
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="sc-hero-idx" className="field-label">
              Top Right Badge
            </label>
            <input
              id="sc-hero-idx"
              type="text"
              value={siteCopy.heroIndexLabel}
              onChange={(e) =>
                updateSiteCopy({ heroIndexLabel: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-loc-label" className="field-label">
              Location Card Title
            </label>
            <input
              id="sc-loc-label"
              type="text"
              value={siteCopy.heroLocationLabel}
              onChange={(e) =>
                updateSiteCopy({ heroLocationLabel: e.target.value })
              }
              className="field"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="sc-loc-value" className="field-label">
              Location Card Value
            </label>
            <input
              id="sc-loc-value"
              type="text"
              value={siteCopy.heroLocationValue}
              onChange={(e) =>
                updateSiteCopy({ heroLocationValue: e.target.value })
              }
              className="field"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="sc-focus-label" className="field-label">
              Focus Card Title
            </label>
            <input
              id="sc-focus-label"
              type="text"
              value={siteCopy.heroFocusLabel}
              onChange={(e) =>
                updateSiteCopy({ heroFocusLabel: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-focus-val" className="field-label">
              Focus Card Value
            </label>
            <input
              id="sc-focus-val"
              type="text"
              value={siteCopy.heroFocusValue}
              onChange={(e) =>
                updateSiteCopy({ heroFocusValue: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-stack-label" className="field-label">
              Core Stack Title
            </label>
            <input
              id="sc-stack-label"
              type="text"
              value={siteCopy.heroStackLabel}
              onChange={(e) =>
                updateSiteCopy({ heroStackLabel: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-stack-val" className="field-label">
              Core Stack Value
            </label>
            <input
              id="sc-stack-val"
              type="text"
              value={siteCopy.heroStackValue}
              onChange={(e) =>
                updateSiteCopy({ heroStackValue: e.target.value })
              }
              className="field font-mono text-xs"
            />
          </div>
        </div>

        <div className="grid gap-5 border-t border-line pt-5 sm:grid-cols-3">
          <div className="space-y-3 border border-line bg-paper p-4">
            <div>
              <label htmlFor="sc-s1-val" className="field-label">
                Stat 1 Number
              </label>
              <input
                id="sc-s1-val"
                type="text"
                value={siteCopy.stat1Value}
                onChange={(e) => updateSiteCopy({ stat1Value: e.target.value })}
                className="field font-display text-xl"
              />
            </div>
            <div>
              <label htmlFor="sc-s1-lbl" className="field-label">
                Stat 1 Label
              </label>
              <input
                id="sc-s1-lbl"
                type="text"
                value={siteCopy.stat1Label}
                onChange={(e) => updateSiteCopy({ stat1Label: e.target.value })}
                className="field"
              />
            </div>
          </div>

          <div className="space-y-3 border border-line bg-paper p-4">
            <div>
              <label htmlFor="sc-s2-val" className="field-label">
                Stat 2 Number
              </label>
              <input
                id="sc-s2-val"
                type="text"
                value={siteCopy.stat2Value}
                onChange={(e) => updateSiteCopy({ stat2Value: e.target.value })}
                className="field font-display text-xl"
              />
            </div>
            <div>
              <label htmlFor="sc-s2-lbl" className="field-label">
                Stat 2 Label
              </label>
              <input
                id="sc-s2-lbl"
                type="text"
                value={siteCopy.stat2Label}
                onChange={(e) => updateSiteCopy({ stat2Label: e.target.value })}
                className="field"
              />
            </div>
          </div>

          <div className="space-y-3 border border-line bg-paper p-4">
            <div>
              <label htmlFor="sc-s3-val" className="field-label">
                Stat 3 Number
              </label>
              <input
                id="sc-s3-val"
                type="text"
                value={siteCopy.stat3Value}
                onChange={(e) => updateSiteCopy({ stat3Value: e.target.value })}
                className="field font-display text-xl"
              />
            </div>
            <div>
              <label htmlFor="sc-s3-lbl" className="field-label">
                Stat 3 Label
              </label>
              <input
                id="sc-s3-lbl"
                type="text"
                value={siteCopy.stat3Label}
                onChange={(e) => updateSiteCopy({ stat3Label: e.target.value })}
                className="field"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-line pt-5">
          <label htmlFor="sc-marquee" className="field-label">
            Marquee Ticker Items — one item per line ({nativeName})
          </label>
          <textarea
            id="sc-marquee"
            rows={4}
            value={siteCopy.marqueeItems.join("\n")}
            onChange={(e) =>
              updateSiteCopy({
                marqueeItems: e.target.value
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            className="field resize-y"
          />
        </div>
      </section>
    </div>
  );
}

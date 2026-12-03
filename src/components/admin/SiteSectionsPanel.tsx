"use client";

import { TranslateButton } from "@/components/admin/TranslateButton";
import type { AdminSettings } from "@/lib/admin-types";
import { EMPTY_LOCALE_COPY } from "@/lib/site-defaults";
import { localeMeta, type Locale, type SiteLocaleCopy } from "@/types";

export function SiteSectionsPanel({
  settings,
  activeLocale,
  onChange,
}: {
  settings: AdminSettings;
  activeLocale: Locale;
  onChange: (next: AdminSettings) => void;
}) {
  const aboutCopy = settings.aboutTranslations[activeLocale] ?? {
    kicker: "",
    title: "",
    body: [],
    quote: "",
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
        if (typeof incoming === "string") {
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
            <p className="kicker">Work &amp; Archive Section Headings</p>
            <p className="mt-1 text-xs text-muted">
              Titles and descriptions for Featured Work and the Archive filter
              section ({nativeName}).
            </p>
          </div>
          <TranslateButton
            sourceLocale={activeLocale}
            translations={settings.siteCopy}
            getSourceFields={(loc) => {
              const c = settings.siteCopy[loc] ?? EMPTY_LOCALE_COPY;
              return {
                workIndex: c.workIndex,
                workKicker: c.workKicker,
                workTitle: c.workTitle,
                workDescription: c.workDescription,
                archiveIndex: c.archiveIndex,
                archiveKicker: c.archiveKicker,
                archiveTitle: c.archiveTitle,
                archiveDescription: c.archiveDescription,
              };
            }}
            hasExistingContent={(val) => Boolean(val?.workTitle?.trim())}
            context="Portfolio Work and Project Archive section titles and descriptions."
            onApply={(generated, overwrite) =>
              applySiteCopyFields(generated, overwrite, [
                "workIndex",
                "workKicker",
                "workTitle",
                "workDescription",
                "archiveIndex",
                "archiveKicker",
                "archiveTitle",
                "archiveDescription",
              ])
            }
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-4">
          <div>
            <label htmlFor="sc-work-idx" className="field-label">
              Work Index
            </label>
            <input
              id="sc-work-idx"
              type="text"
              value={siteCopy.workIndex}
              onChange={(e) => updateSiteCopy({ workIndex: e.target.value })}
              className="field font-mono"
            />
          </div>
          <div>
            <label htmlFor="sc-work-kicker" className="field-label">
              Work Kicker
            </label>
            <input
              id="sc-work-kicker"
              type="text"
              value={siteCopy.workKicker}
              onChange={(e) => updateSiteCopy({ workKicker: e.target.value })}
              className="field"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="sc-work-title" className="field-label">
              Work Heading
            </label>
            <input
              id="sc-work-title"
              type="text"
              value={siteCopy.workTitle}
              onChange={(e) => updateSiteCopy({ workTitle: e.target.value })}
              className="field"
            />
          </div>
        </div>
        <div>
          <label htmlFor="sc-work-desc" className="field-label">
            Work Description
          </label>
          <textarea
            id="sc-work-desc"
            rows={2}
            value={siteCopy.workDescription}
            onChange={(e) =>
              updateSiteCopy({ workDescription: e.target.value })
            }
            className="field resize-y"
          />
        </div>

        <div className="grid gap-5 border-t border-line pt-5 sm:grid-cols-4">
          <div>
            <label htmlFor="sc-arch-idx" className="field-label">
              Archive Index
            </label>
            <input
              id="sc-arch-idx"
              type="text"
              value={siteCopy.archiveIndex}
              onChange={(e) => updateSiteCopy({ archiveIndex: e.target.value })}
              className="field font-mono"
            />
          </div>
          <div>
            <label htmlFor="sc-arch-kicker" className="field-label">
              Archive Kicker
            </label>
            <input
              id="sc-arch-kicker"
              type="text"
              value={siteCopy.archiveKicker}
              onChange={(e) =>
                updateSiteCopy({ archiveKicker: e.target.value })
              }
              className="field"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="sc-arch-title" className="field-label">
              Archive Heading
            </label>
            <input
              id="sc-arch-title"
              type="text"
              value={siteCopy.archiveTitle}
              onChange={(e) => updateSiteCopy({ archiveTitle: e.target.value })}
              className="field"
            />
          </div>
        </div>
        <div>
          <label htmlFor="sc-arch-desc" className="field-label">
            Archive Description
          </label>
          <textarea
            id="sc-arch-desc"
            rows={2}
            value={siteCopy.archiveDescription}
            onChange={(e) =>
              updateSiteCopy({ archiveDescription: e.target.value })
            }
            className="field resize-y"
          />
        </div>
      </section>

      <section className="space-y-5 border border-line bg-surface p-6">
        <div className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="kicker">About Biography &amp; Pull Quote</p>
            <p className="mt-1 text-xs text-muted">
              Long-form bio, paragraphs, and quote ({nativeName}).
            </p>
          </div>

          <TranslateButton
            sourceLocale={activeLocale}
            translations={settings.aboutTranslations}
            getSourceFields={(loc) => ({
              kicker: settings.aboutTranslations[loc]?.kicker ?? "",
              title: settings.aboutTranslations[loc]?.title ?? "",
              body: settings.aboutTranslations[loc]?.body ?? [],
              quote: settings.aboutTranslations[loc]?.quote ?? "",
            })}
            hasExistingContent={(val) =>
              Boolean(val?.title?.trim() || (val?.body?.length ?? 0) > 0)
            }
            context="Portfolio About section biography and philosophy quote."
            onApply={(generated, overwrite) => {
              const next = { ...settings.aboutTranslations };
              for (const [loc, val] of Object.entries(generated)) {
                const key = loc as Locale;
                const existing = next[key];
                const hasContent = Boolean(
                  existing?.title?.trim() || (existing?.body?.length ?? 0) > 0,
                );
                if (!overwrite && hasContent) continue;
                next[key] = {
                  kicker: String(val?.kicker ?? ""),
                  title: String(val?.title ?? ""),
                  body: Array.isArray(val?.body) ? val.body.map(String) : [],
                  quote: String(val?.quote ?? ""),
                };
              }
              onChange({ ...settings, aboutTranslations: next });
            }}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-5">
          <div>
            <label htmlFor="sc-about-idx" className="field-label">
              Index
            </label>
            <input
              id="sc-about-idx"
              type="text"
              value={siteCopy.aboutIndex}
              onChange={(e) => updateSiteCopy({ aboutIndex: e.target.value })}
              className="field font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="about-kicker" className="field-label">
              Kicker ({nativeName})
            </label>
            <input
              id="about-kicker"
              type="text"
              value={aboutCopy.kicker}
              onChange={(e) =>
                onChange({
                  ...settings,
                  aboutTranslations: {
                    ...settings.aboutTranslations,
                    [activeLocale]: { ...aboutCopy, kicker: e.target.value },
                  },
                })
              }
              className="field"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="about-title" className="field-label">
              Heading ({nativeName})
            </label>
            <input
              id="about-title"
              type="text"
              value={aboutCopy.title}
              onChange={(e) =>
                onChange({
                  ...settings,
                  aboutTranslations: {
                    ...settings.aboutTranslations,
                    [activeLocale]: { ...aboutCopy, title: e.target.value },
                  },
                })
              }
              className="field"
            />
          </div>
        </div>

        <div>
          <label htmlFor="about-body" className="field-label">
            Body paragraphs — separate paragraphs with a blank line ({nativeName}
            )
          </label>
          <textarea
            id="about-body"
            rows={6}
            value={aboutCopy.body.join("\n\n")}
            onChange={(e) =>
              onChange({
                ...settings,
                aboutTranslations: {
                  ...settings.aboutTranslations,
                  [activeLocale]: {
                    ...aboutCopy,
                    body: e.target.value
                      .split(/\n\s*\n/)
                      .map((p) => p.trim())
                      .filter(Boolean),
                  },
                },
              })
            }
            className="field resize-y"
          />
        </div>

        <div>
          <label htmlFor="about-quote" className="field-label">
            Pull quote ({nativeName})
          </label>
          <textarea
            id="about-quote"
            rows={2}
            value={aboutCopy.quote}
            onChange={(e) =>
              onChange({
                ...settings,
                aboutTranslations: {
                  ...settings.aboutTranslations,
                  [activeLocale]: { ...aboutCopy, quote: e.target.value },
                },
              })
            }
            className="field resize-y"
          />
        </div>
      </section>

      <section className="space-y-5 border border-line bg-surface p-6">
        <div className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="kicker">About Cards, Toolkit Labels &amp; Principles</p>
            <p className="mt-1 text-xs text-muted">
              Currently / Based-in boxes, toolkit row titles, and your 4 working
              principles ({nativeName}).
            </p>
          </div>
          <TranslateButton
            sourceLocale={activeLocale}
            translations={settings.siteCopy}
            getSourceFields={(loc) => {
              const c = settings.siteCopy[loc] ?? EMPTY_LOCALE_COPY;
              return {
                aboutIndex: c.aboutIndex,
                aboutCurrentlyLabel: c.aboutCurrentlyLabel,
                aboutCurrentlyValue: c.aboutCurrentlyValue,
                aboutBasedInLabel: c.aboutBasedInLabel,
                aboutBasedInValue: c.aboutBasedInValue,
                toolkitKicker: c.toolkitKicker,
                toolkitBuildLabel: c.toolkitBuildLabel,
                toolkitIntelligenceLabel: c.toolkitIntelligenceLabel,
                toolkitCraftLabel: c.toolkitCraftLabel,
                principlesKicker: c.principlesKicker,
                principle1Title: c.principle1Title,
                principle1Body: c.principle1Body,
                principle2Title: c.principle2Title,
                principle2Body: c.principle2Body,
                principle3Title: c.principle3Title,
                principle3Body: c.principle3Body,
                principle4Title: c.principle4Title,
                principle4Body: c.principle4Body,
              };
            }}
            hasExistingContent={(val) => Boolean(val?.principle1Title?.trim())}
            context="Portfolio About section status cards, toolkit group labels, and 4 engineering principles."
            onApply={(generated, overwrite) =>
              applySiteCopyFields(generated, overwrite, [
                "aboutIndex",
                "aboutCurrentlyLabel",
                "aboutCurrentlyValue",
                "aboutBasedInLabel",
                "aboutBasedInValue",
                "toolkitKicker",
                "toolkitBuildLabel",
                "toolkitIntelligenceLabel",
                "toolkitCraftLabel",
                "principlesKicker",
                "principle1Title",
                "principle1Body",
                "principle2Title",
                "principle2Body",
                "principle3Title",
                "principle3Body",
                "principle4Title",
                "principle4Body",
              ])
            }
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="sc-cur-lbl" className="field-label">
              Currently Label
            </label>
            <input
              id="sc-cur-lbl"
              type="text"
              value={siteCopy.aboutCurrentlyLabel}
              onChange={(e) =>
                updateSiteCopy({ aboutCurrentlyLabel: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-base-lbl" className="field-label">
              Based-In Label
            </label>
            <input
              id="sc-base-lbl"
              type="text"
              value={siteCopy.aboutBasedInLabel}
              onChange={(e) =>
                updateSiteCopy({ aboutBasedInLabel: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-cur-val" className="field-label">
              Currently Text
            </label>
            <textarea
              id="sc-cur-val"
              rows={2}
              value={siteCopy.aboutCurrentlyValue}
              onChange={(e) =>
                updateSiteCopy({ aboutCurrentlyValue: e.target.value })
              }
              className="field resize-y"
            />
          </div>
          <div>
            <label htmlFor="sc-base-val" className="field-label">
              Based-In Text
            </label>
            <textarea
              id="sc-base-val"
              rows={2}
              value={siteCopy.aboutBasedInValue}
              onChange={(e) =>
                updateSiteCopy({ aboutBasedInValue: e.target.value })
              }
              className="field resize-y"
            />
          </div>
        </div>

        <div className="grid gap-5 border-t border-line pt-5 sm:grid-cols-4">
          <div>
            <label htmlFor="sc-tk-kicker" className="field-label">
              Toolkit Kicker
            </label>
            <input
              id="sc-tk-kicker"
              type="text"
              value={siteCopy.toolkitKicker}
              onChange={(e) => updateSiteCopy({ toolkitKicker: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-tk-b" className="field-label">
              Group 1 Label
            </label>
            <input
              id="sc-tk-b"
              type="text"
              value={siteCopy.toolkitBuildLabel}
              onChange={(e) =>
                updateSiteCopy({ toolkitBuildLabel: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-tk-i" className="field-label">
              Group 2 Label
            </label>
            <input
              id="sc-tk-i"
              type="text"
              value={siteCopy.toolkitIntelligenceLabel}
              onChange={(e) =>
                updateSiteCopy({ toolkitIntelligenceLabel: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-tk-c" className="field-label">
              Group 3 Label
            </label>
            <input
              id="sc-tk-c"
              type="text"
              value={siteCopy.toolkitCraftLabel}
              onChange={(e) =>
                updateSiteCopy({ toolkitCraftLabel: e.target.value })
              }
              className="field"
            />
          </div>
        </div>

        <div className="grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
          {([1, 2, 3, 4] as const).map((num) => {
            const titleKey = `principle${num}Title` as keyof SiteLocaleCopy;
            const bodyKey = `principle${num}Body` as keyof SiteLocaleCopy;
            return (
              <div
                key={num}
                className="space-y-3 border border-line bg-paper p-4"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                  Principle 0{num}
                </p>
                <div>
                  <label htmlFor={`sc-p${num}-t`} className="field-label">
                    Title
                  </label>
                  <input
                    id={`sc-p${num}-t`}
                    type="text"
                    value={String(siteCopy[titleKey] ?? "")}
                    onChange={(e) =>
                      updateSiteCopy({ [titleKey]: e.target.value })
                    }
                    className="field"
                  />
                </div>
                <div>
                  <label htmlFor={`sc-p${num}-b`} className="field-label">
                    Body
                  </label>
                  <textarea
                    id={`sc-p${num}-b`}
                    rows={2}
                    value={String(siteCopy[bodyKey] ?? "")}
                    onChange={(e) =>
                      updateSiteCopy({ [bodyKey]: e.target.value })
                    }
                    className="field resize-y"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-5 border border-line bg-surface p-6">
        <div className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="kicker">Credentials &amp; Events Headings</p>
            <p className="mt-1 text-xs text-muted">
              Headings and labels for your certifications and speaking timeline (
              {nativeName}).
            </p>
          </div>
          <TranslateButton
            sourceLocale={activeLocale}
            translations={settings.siteCopy}
            getSourceFields={(loc) => {
              const c = settings.siteCopy[loc] ?? EMPTY_LOCALE_COPY;
              return {
                credentialsIndex: c.credentialsIndex,
                credentialsKicker: c.credentialsKicker,
                credentialsTitle: c.credentialsTitle,
                credentialsDescription: c.credentialsDescription,
                certificationsHeading: c.certificationsHeading,
                eventsHeading: c.eventsHeading,
                verifyCredential: c.verifyCredential,
                noEventsText: c.noEventsText,
              };
            }}
            hasExistingContent={(val) => Boolean(val?.credentialsTitle?.trim())}
            context="Portfolio Credentials & Events section headings and labels."
            onApply={(generated, overwrite) =>
              applySiteCopyFields(generated, overwrite, [
                "credentialsIndex",
                "credentialsKicker",
                "credentialsTitle",
                "credentialsDescription",
                "certificationsHeading",
                "eventsHeading",
                "verifyCredential",
                "noEventsText",
              ])
            }
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-4">
          <div>
            <label htmlFor="sc-cred-idx" className="field-label">
              Index
            </label>
            <input
              id="sc-cred-idx"
              type="text"
              value={siteCopy.credentialsIndex}
              onChange={(e) =>
                updateSiteCopy({ credentialsIndex: e.target.value })
              }
              className="field font-mono"
            />
          </div>
          <div>
            <label htmlFor="sc-cred-kicker" className="field-label">
              Kicker
            </label>
            <input
              id="sc-cred-kicker"
              type="text"
              value={siteCopy.credentialsKicker}
              onChange={(e) =>
                updateSiteCopy({ credentialsKicker: e.target.value })
              }
              className="field"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="sc-cred-title" className="field-label">
              Heading
            </label>
            <input
              id="sc-cred-title"
              type="text"
              value={siteCopy.credentialsTitle}
              onChange={(e) =>
                updateSiteCopy({ credentialsTitle: e.target.value })
              }
              className="field"
            />
          </div>
        </div>

        <div>
          <label htmlFor="sc-cred-desc" className="field-label">
            Description
          </label>
          <textarea
            id="sc-cred-desc"
            rows={2}
            value={siteCopy.credentialsDescription}
            onChange={(e) =>
              updateSiteCopy({ credentialsDescription: e.target.value })
            }
            className="field resize-y"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="sc-cert-h" className="field-label">
              Certifications Title
            </label>
            <input
              id="sc-cert-h"
              type="text"
              value={siteCopy.certificationsHeading}
              onChange={(e) =>
                updateSiteCopy({ certificationsHeading: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-evt-h" className="field-label">
              Events Title
            </label>
            <input
              id="sc-evt-h"
              type="text"
              value={siteCopy.eventsHeading}
              onChange={(e) => updateSiteCopy({ eventsHeading: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-verify" className="field-label">
              Verify Link Label
            </label>
            <input
              id="sc-verify"
              type="text"
              value={siteCopy.verifyCredential}
              onChange={(e) =>
                updateSiteCopy({ verifyCredential: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-no-evt" className="field-label">
              Empty Events Fallback
            </label>
            <input
              id="sc-no-evt"
              type="text"
              value={siteCopy.noEventsText}
              onChange={(e) => updateSiteCopy({ noEventsText: e.target.value })}
              className="field"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

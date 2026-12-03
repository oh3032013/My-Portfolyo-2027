"use client";

import { TranslateButton } from "@/components/admin/TranslateButton";
import type { AdminSettings } from "@/lib/admin-types";
import { EMPTY_LOCALE_COPY } from "@/lib/site-defaults";
import { localeMeta, type Locale, type SiteLocaleCopy } from "@/types";

export function SiteContactFooterPanel({
  settings,
  activeLocale,
  onChange,
}: {
  settings: AdminSettings;
  activeLocale: Locale;
  onChange: (next: AdminSettings) => void;
}) {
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
            <p className="kicker">Contact Section &amp; Form Copy</p>
            <p className="mt-1 text-xs text-muted">
              Headings, direct links labels, and contact form messages (
              {nativeName}).
            </p>
          </div>
          <TranslateButton
            sourceLocale={activeLocale}
            translations={settings.siteCopy}
            getSourceFields={(loc) => {
              const c = settings.siteCopy[loc] ?? EMPTY_LOCALE_COPY;
              return {
                contactIndex: c.contactIndex,
                contactKicker: c.contactKicker,
                contactTitle: c.contactTitle,
                contactDescription: c.contactDescription,
                contactEmailLabel: c.contactEmailLabel,
                contactBookingLabel: c.contactBookingLabel,
                contactSocialsLabel: c.contactSocialsLabel,
                formSubmitLabel: c.formSubmitLabel,
                formPrivacyNote: c.formPrivacyNote,
                formSuccessMessage: c.formSuccessMessage,
              };
            }}
            hasExistingContent={(val) => Boolean(val?.contactTitle?.trim())}
            context="Portfolio Contact section headings, labels, and form submission messages."
            onApply={(generated, overwrite) =>
              applySiteCopyFields(generated, overwrite, [
                "contactIndex",
                "contactKicker",
                "contactTitle",
                "contactDescription",
                "contactEmailLabel",
                "contactBookingLabel",
                "contactSocialsLabel",
                "formSubmitLabel",
                "formPrivacyNote",
                "formSuccessMessage",
              ])
            }
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-4">
          <div>
            <label htmlFor="sc-con-idx" className="field-label">
              Index
            </label>
            <input
              id="sc-con-idx"
              type="text"
              value={siteCopy.contactIndex}
              onChange={(e) => updateSiteCopy({ contactIndex: e.target.value })}
              className="field font-mono"
            />
          </div>
          <div>
            <label htmlFor="sc-con-kicker" className="field-label">
              Kicker
            </label>
            <input
              id="sc-con-kicker"
              type="text"
              value={siteCopy.contactKicker}
              onChange={(e) =>
                updateSiteCopy({ contactKicker: e.target.value })
              }
              className="field"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="sc-con-title" className="field-label">
              Heading
            </label>
            <input
              id="sc-con-title"
              type="text"
              value={siteCopy.contactTitle}
              onChange={(e) => updateSiteCopy({ contactTitle: e.target.value })}
              className="field"
            />
          </div>
        </div>

        <div>
          <label htmlFor="sc-con-desc" className="field-label">
            Description
          </label>
          <textarea
            id="sc-con-desc"
            rows={2}
            value={siteCopy.contactDescription}
            onChange={(e) =>
              updateSiteCopy({ contactDescription: e.target.value })
            }
            className="field resize-y"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="sc-con-email" className="field-label">
              Email Label
            </label>
            <input
              id="sc-con-email"
              type="text"
              value={siteCopy.contactEmailLabel}
              onChange={(e) =>
                updateSiteCopy({ contactEmailLabel: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-con-book" className="field-label">
              Booking Call Label
            </label>
            <input
              id="sc-con-book"
              type="text"
              value={siteCopy.contactBookingLabel}
              onChange={(e) =>
                updateSiteCopy({ contactBookingLabel: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-con-soc" className="field-label">
              Socials Label
            </label>
            <input
              id="sc-con-soc"
              type="text"
              value={siteCopy.contactSocialsLabel}
              onChange={(e) =>
                updateSiteCopy({ contactSocialsLabel: e.target.value })
              }
              className="field"
            />
          </div>
        </div>

        <div className="grid gap-5 border-t border-line pt-5 sm:grid-cols-3">
          <div>
            <label htmlFor="sc-form-btn" className="field-label">
              Submit Button Label
            </label>
            <input
              id="sc-form-btn"
              type="text"
              value={siteCopy.formSubmitLabel}
              onChange={(e) =>
                updateSiteCopy({ formSubmitLabel: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-form-priv" className="field-label">
              Privacy Note
            </label>
            <input
              id="sc-form-priv"
              type="text"
              value={siteCopy.formPrivacyNote}
              onChange={(e) =>
                updateSiteCopy({ formPrivacyNote: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-form-ok" className="field-label">
              Success Confirmation Message
            </label>
            <input
              id="sc-form-ok"
              type="text"
              value={siteCopy.formSuccessMessage}
              onChange={(e) =>
                updateSiteCopy({ formSuccessMessage: e.target.value })
              }
              className="field"
            />
          </div>
        </div>
      </section>

      <section className="space-y-5 border border-line bg-surface p-6">
        <div className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="kicker">Footer Copy &amp; Credits</p>
            <p className="mt-1 text-xs text-muted">
              Tagline, column headings, copyright line, and bottom credits (
              {nativeName}).
            </p>
          </div>
          <TranslateButton
            sourceLocale={activeLocale}
            translations={settings.siteCopy}
            getSourceFields={(loc) => {
              const c = settings.siteCopy[loc] ?? EMPTY_LOCALE_COPY;
              return {
                footerTagline: c.footerTagline,
                footerBuilt: c.footerBuilt,
                footerStack: c.footerStack,
                footerRights: c.footerRights,
                footerSitemapHeading: c.footerSitemapHeading,
                footerLanguagesHeading: c.footerLanguagesHeading,
                footerElsewhereHeading: c.footerElsewhereHeading,
                footerBackToTop: c.footerBackToTop,
              };
            }}
            hasExistingContent={(val) => Boolean(val?.footerTagline?.trim())}
            context="Portfolio Footer tagline, navigation headings, copyright, and bottom credits."
            onApply={(generated, overwrite) =>
              applySiteCopyFields(generated, overwrite, [
                "footerTagline",
                "footerBuilt",
                "footerStack",
                "footerRights",
                "footerSitemapHeading",
                "footerLanguagesHeading",
                "footerElsewhereHeading",
                "footerBackToTop",
              ])
            }
          />
        </div>

        <div>
          <label htmlFor="sc-ft-tag" className="field-label">
            Footer Tagline
          </label>
          <textarea
            id="sc-ft-tag"
            rows={2}
            value={siteCopy.footerTagline}
            onChange={(e) => updateSiteCopy({ footerTagline: e.target.value })}
            className="field resize-y"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="sc-ft-map" className="field-label">
              Column 1 Heading
            </label>
            <input
              id="sc-ft-map"
              type="text"
              value={siteCopy.footerSitemapHeading}
              onChange={(e) =>
                updateSiteCopy({ footerSitemapHeading: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-ft-lang" className="field-label">
              Column 2 Heading
            </label>
            <input
              id="sc-ft-lang"
              type="text"
              value={siteCopy.footerLanguagesHeading}
              onChange={(e) =>
                updateSiteCopy({ footerLanguagesHeading: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-ft-els" className="field-label">
              Column 3 Heading
            </label>
            <input
              id="sc-ft-els"
              type="text"
              value={siteCopy.footerElsewhereHeading}
              onChange={(e) =>
                updateSiteCopy({ footerElsewhereHeading: e.target.value })
              }
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-ft-top" className="field-label">
              Back to Top Label
            </label>
            <input
              id="sc-ft-top"
              type="text"
              value={siteCopy.footerBackToTop}
              onChange={(e) =>
                updateSiteCopy({ footerBackToTop: e.target.value })
              }
              className="field"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="sc-ft-rights" className="field-label">
              Copyright Suffix
            </label>
            <input
              id="sc-ft-rights"
              type="text"
              value={siteCopy.footerRights}
              onChange={(e) => updateSiteCopy({ footerRights: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-ft-built" className="field-label">
              Location Credit
            </label>
            <input
              id="sc-ft-built"
              type="text"
              value={siteCopy.footerBuilt}
              onChange={(e) => updateSiteCopy({ footerBuilt: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-ft-stack" className="field-label">
              Tech Credit
            </label>
            <input
              id="sc-ft-stack"
              type="text"
              value={siteCopy.footerStack}
              onChange={(e) => updateSiteCopy({ footerStack: e.target.value })}
              className="field"
            />
          </div>
        </div>
      </section>

      <section className="space-y-5 border border-line bg-surface p-6">
        <div className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="kicker">SEO &amp; Browser Tab Metadata</p>
            <p className="mt-1 text-xs text-muted">
              Page title &amp; search description shown on Google and social
              previews ({nativeName}).
            </p>
          </div>
          <TranslateButton
            sourceLocale={activeLocale}
            translations={settings.siteCopy}
            getSourceFields={(loc) => {
              const c = settings.siteCopy[loc] ?? EMPTY_LOCALE_COPY;
              return {
                metaTitle: c.metaTitle,
                metaDescription: c.metaDescription,
              };
            }}
            hasExistingContent={(val) => Boolean(val?.metaTitle?.trim())}
            context="Portfolio SEO page title and meta description."
            onApply={(generated, overwrite) =>
              applySiteCopyFields(generated, overwrite, [
                "metaTitle",
                "metaDescription",
              ])
            }
          />
        </div>

        <div className="grid gap-5">
          <div>
            <label htmlFor="sc-meta-title" className="field-label">
              Page Title ({nativeName})
            </label>
            <input
              id="sc-meta-title"
              type="text"
              value={siteCopy.metaTitle}
              onChange={(e) => updateSiteCopy({ metaTitle: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="sc-meta-desc" className="field-label">
              Meta Description ({nativeName})
            </label>
            <textarea
              id="sc-meta-desc"
              rows={2}
              value={siteCopy.metaDescription}
              onChange={(e) =>
                updateSiteCopy({ metaDescription: e.target.value })
              }
              className="field resize-y"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

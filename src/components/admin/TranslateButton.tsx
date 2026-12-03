"use client";

import { useState } from "react";
import { Languages, Loader2 } from "lucide-react";

import { localeMeta, locales, type Locale } from "@/types";

type TranslateFields = Record<string, string | string[]>;

type TranslateButtonProps<T extends TranslateFields> = {
  sourceLocale: Locale;
  translations: Partial<Record<Locale, T>>;
  getSourceFields: (locale: Locale) => T;
  hasExistingContent: (value: T | undefined) => boolean;
  onApply: (
    generated: Partial<Record<Locale, T>>,
    overwriteExisting: boolean,
  ) => void;
  context?: string;
};

export function TranslateButton<T extends TranslateFields>({
  sourceLocale,
  translations,
  getSourceFields,
  hasExistingContent,
  onApply,
  context,
}: TranslateButtonProps<T>) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [confirmMode, setConfirmMode] = useState(false);

  const filledTargets = locales.filter(
    (loc) => loc !== sourceLocale && hasExistingContent(translations[loc]),
  );

  async function runTranslate(overwriteExisting: boolean) {
    setConfirmMode(false);
    setLoading(true);
    setError(null);
    setStatus(null);

    const targetLocales = overwriteExisting
      ? locales.filter((loc) => loc !== sourceLocale)
      : locales.filter(
          (loc) =>
            loc !== sourceLocale && !hasExistingContent(translations[loc]),
        );

    if (targetLocales.length === 0) {
      setLoading(false);
      setStatus("All target languages already have content.");
      return;
    }

    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceLocale,
          targetLocales,
          fields: getSourceFields(sourceLocale),
          context,
        }),
      });

      const data = (await response.json()) as {
        translations?: Partial<Record<Locale, T>>;
        error?: string;
        message?: string;
      };

      if (!response.ok) {
        setError(
          data.message ?? data.error ?? "Failed to translate content.",
        );
        return;
      }

      const generated = data.translations ?? {};
      onApply(generated, overwriteExisting);
      const count = Object.keys(generated).length;
      setStatus(
        `Filled ${count} ${count === 1 ? "language" : "languages"} from ${localeMeta[sourceLocale].short}. Review before saving.`,
      );
    } catch {
      setError("Network error while calling translation endpoint.");
    } finally {
      setLoading(false);
    }
  }

  function handleClick() {
    setError(null);
    setStatus(null);
    if (filledTargets.length > 0) {
      setConfirmMode(true);
      return;
    }
    void runTranslate(true);
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleClick}
          disabled={loading}
          className="btn btn-accent min-h-[2.4rem] px-3.5 py-1.5 text-[11px] whitespace-nowrap"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              Translating from {localeMeta[sourceLocale].short}…
            </>
          ) : (
            <>
              <Languages className="h-3.5 w-3.5" aria-hidden />
              Translate with AI ({localeMeta[sourceLocale].short} → All)
            </>
          )}
        </button>

        {status ? (
          <p role="status" className="font-mono text-[11px] text-ink-soft">
            {status}
          </p>
        ) : null}
      </div>

      {confirmMode ? (
        <div className="flex flex-wrap items-center gap-3 border border-line-strong bg-surface-2 px-4 py-3 text-xs">
          <span className="text-ink">
            {filledTargets.length}{" "}
            {filledTargets.length === 1 ? "locale already has" : "locales already have"}{" "}
            translations. How should AI apply changes?
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void runTranslate(false)}
              className="btn btn-primary min-h-[2rem] px-3 py-1 text-[10px]"
            >
              Fill empty only
            </button>
            <button
              type="button"
              onClick={() => void runTranslate(true)}
              className="btn btn-ghost min-h-[2rem] px-3 py-1 text-[10px]"
            >
              Overwrite all
            </button>
            <button
              type="button"
              onClick={() => setConfirmMode(false)}
              className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted hover:text-ink"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-xs text-accent">
          {error}
        </p>
      ) : null}
    </div>
  );
}

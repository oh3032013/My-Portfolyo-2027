"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useTranslations } from "next-intl";

export function CopyEmail({ email }: { email: string }) {
  const t = useTranslations("common");
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  return (
    <div className="flex items-center justify-between gap-3 border-b border-line py-4">
      <a
        href={`mailto:${email}`}
        dir="ltr"
        className="link-underline font-mono text-[0.82rem] text-ink"
      >
        {email}
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? t("copied") : t("copyEmail")}
        title={copied ? t("copied") : t("copyEmail")}
        className="grid h-8 w-8 shrink-0 place-items-center border border-line text-muted transition-colors hover:border-ink hover:text-ink"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-accent" aria-hidden />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden />
        )}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? t("copied") : ""}
      </span>
    </div>
  );
}

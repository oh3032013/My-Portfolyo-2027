"use client";

import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  const tCommon = useTranslations("common");

  return (
    <div className="container-page flex min-h-[70vh] flex-col justify-center py-24 pt-[7rem]">
      <p className="kicker flex items-center gap-3">
        <span className="text-accent">{t("kicker")}</span>
        <span className="h-px w-10 bg-line-strong" aria-hidden />
      </p>
      <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.6rem,7vw,6rem)] leading-[0.95] tracking-[-0.04em]">
        {t("title")}
      </h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">
        {t("description")}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">
          {t("cta")}
        </Link>
        <Link href="/work" className="btn btn-ghost">
          {tCommon("allProjects")}
        </Link>
      </div>
    </div>
  );
}

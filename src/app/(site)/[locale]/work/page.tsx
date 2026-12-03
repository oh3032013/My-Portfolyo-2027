import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ProjectFilter } from "@/components/work/ProjectFilter";
import { getProjects, getSiteSettings } from "@/lib/content";
import { localize } from "@/lib/localized";
import type { Locale } from "@/types";

type WorkPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: WorkPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "sections" });
  const settings = await getSiteSettings();
  const copy = localize(settings.siteCopy, locale as Locale);

  return {
    title: copy?.archiveTitle?.trim() || t("archiveTitle"),
    description: copy?.archiveDescription?.trim() || t("archiveDescription"),
    alternates: {
      canonical: `/${locale}/work`,
    },
  };
}

export default async function WorkPage({ params }: WorkPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("sections");
  const tWork = await getTranslations("work");
  const [projects, settings] = await Promise.all([
    getProjects(),
    getSiteSettings(),
  ]);
  const copy = localize(settings.siteCopy, locale as Locale);

  return (
    <div className="pt-[4.5rem]">
      <div className="container-page">
        <header className="border-b border-line pb-10 pt-[clamp(3rem,7vw,5.5rem)]">
          <p className="kicker flex flex-wrap items-center gap-3">
            <span className="text-accent">00</span>
            <span className="h-px w-8 bg-line-strong" aria-hidden />
            <span>{copy?.archiveKicker?.trim() || t("archiveKicker")}</span>
            <span className="text-line-strong" aria-hidden>
              /
            </span>
            <span>{tWork("count", { count: projects.length })}</span>
          </p>
          <div className="mt-7 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h1 className="max-w-3xl font-display text-[clamp(2.7rem,6.5vw,6rem)] leading-[0.92] tracking-[-0.04em]">
              {copy?.archiveTitle?.trim() || t("archiveTitle")}
            </h1>
            <p className="max-w-xs text-sm leading-relaxed text-muted md:pb-2">
              {copy?.archiveDescription?.trim() || t("archiveDescription")}
            </p>
          </div>
        </header>

        <div className="py-10">
          <ProjectFilter projects={projects} />
        </div>
      </div>
    </div>
  );
}

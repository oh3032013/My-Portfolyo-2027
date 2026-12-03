import { getLocale, getTranslations } from "next-intl/server";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectFilter } from "@/components/work/ProjectFilter";
import { getProjects, getSiteSettings } from "@/lib/content";
import { localize } from "@/lib/localized";
import type { Locale } from "@/types";

export async function ArchiveSection() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("sections");
  const [projects, settings] = await Promise.all([
    getProjects(),
    getSiteSettings(),
  ]);
  const copy = localize(settings.siteCopy, locale);

  return (
    <section id="archive" className="border-t border-line bg-surface">
      <div className="container-page section-pad">
        <SectionHeading
          index={copy?.archiveIndex?.trim() || "01.5"}
          kicker={copy?.archiveKicker?.trim() || t("archiveKicker")}
          title={copy?.archiveTitle?.trim() || t("archiveTitle")}
          description={
            copy?.archiveDescription?.trim() || t("archiveDescription")
          }
        />
        <div className="mt-10">
          <ProjectFilter projects={projects} />
        </div>
      </div>
    </section>
  );
}

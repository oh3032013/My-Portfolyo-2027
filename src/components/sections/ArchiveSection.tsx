import { getTranslations } from "next-intl/server";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectFilter } from "@/components/work/ProjectFilter";
import { getProjects } from "@/lib/content";

export async function ArchiveSection() {
  const t = await getTranslations("sections");
  const projects = await getProjects();

  return (
    <section id="archive" className="border-t border-line bg-surface">
      <div className="container-page section-pad">
        <SectionHeading
          index="01.5"
          kicker={t("archiveKicker")}
          title={t("archiveTitle")}
          description={t("archiveDescription")}
        />
        <div className="mt-10">
          <ProjectFilter projects={projects} />
        </div>
      </div>
    </section>
  );
}

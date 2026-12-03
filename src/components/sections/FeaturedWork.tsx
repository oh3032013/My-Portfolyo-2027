import { ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectCard } from "@/components/work/ProjectCard";
import { Link } from "@/i18n/navigation";
import { getFeaturedProjects, getSiteSettings } from "@/lib/content";
import { localize } from "@/lib/localized";
import type { Locale } from "@/types";

const layout = [
  { span: "lg:col-span-7", size: "large" as const },
  { span: "lg:col-span-5 lg:mt-16", size: "default" as const },
  { span: "lg:col-span-5", size: "default" as const },
  { span: "lg:col-span-7 lg:mt-6", size: "large" as const },
];

export async function FeaturedWork() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("sections");
  const tCommon = await getTranslations("common");
  const [featured, settings] = await Promise.all([
    getFeaturedProjects(4),
    getSiteSettings(),
  ]);
  const copy = localize(settings.siteCopy, locale);

  return (
    <section id="work" className="section-pad">
      <div className="container-page">
        <SectionHeading
          index={copy?.workIndex?.trim() || t("workIndex")}
          kicker={copy?.workKicker?.trim() || t("workKicker")}
          title={copy?.workTitle?.trim() || t("workTitle")}
          description={copy?.workDescription?.trim() || t("workDescription")}
          action={
            <Link
              href="/work"
              className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink"
            >
              <span className="link-underline">
                {copy?.viewAll?.trim() || tCommon("viewAll")}
              </span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100"
                aria-hidden
              />
            </Link>
          }
        />

        <div className="mt-12 grid gap-x-6 gap-y-14 lg:grid-cols-12">
          {featured.map((project, index) => (
            <Reveal
              key={project.id}
              delay={index * 60}
              className={layout[index]?.span ?? "lg:col-span-6"}
            >
              <ProjectCard
                project={project}
                index={index + 1}
                size={layout[index]?.size ?? "default"}
                priority={index === 0}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

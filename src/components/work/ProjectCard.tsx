"use client";

import { ArrowUpRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { ProjectCover } from "@/components/work/ProjectCover";
import { Link } from "@/i18n/navigation";
import { localize } from "@/lib/localized";
import { cn } from "@/lib/utils";
import type { Locale, Project } from "@/types";

type ProjectCardProps = {
  project: Project;
  index: number;
  size?: "default" | "large";
  priority?: boolean;
};

export function ProjectCard({
  project,
  index,
  size = "default",
  priority = false,
}: ProjectCardProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations("work");
  const tCategories = useTranslations("categories");
  const translation = localize(project.translations, locale);
  const title = translation?.title ?? project.slug;
  const summary = translation?.summary ?? "";
  const extraTech = Math.max(project.techStack.length - 3, 0);

  return (
    <Link
      href={`/work/${project.slug}`}
      className="group flex h-full flex-col focus-visible:outline-offset-8"
    >
      <div className="relative">
        <ProjectCover
          project={project}
          index={index}
          title={title}
          priority={priority}
          className={cn(
            size === "large" ? "aspect-[16/11]" : "aspect-[4/3]",
          )}
          sizes={
            size === "large"
              ? "(max-width: 768px) 100vw, 58vw"
              : "(max-width: 768px) 100vw, 42vw"
          }
        />
        <span className="absolute bottom-3 end-3 grid h-10 w-10 place-items-center rounded-full border border-line/20 bg-paper text-ink transition-colors duration-300 group-hover:bg-accent group-hover:text-accent-ink">
          <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4 border-t border-line pt-3">
        <p className="kicker">
          {tCategories(project.category)}
          <span className="mx-2 text-line-strong" aria-hidden>
            /
          </span>
          {project.year}
        </p>
        {project.featured ? (
          <span className="kicker text-accent">{t("featured")}</span>
        ) : null}
      </div>

      <h3
        className={cn(
          "mt-2 font-display leading-[1.02] tracking-[-0.025em] transition-colors duration-300 group-hover:text-accent",
          size === "large"
            ? "text-[clamp(2rem,3.4vw,3.2rem)]"
            : "text-[clamp(1.7rem,2.4vw,2.4rem)]",
        )}
      >
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        {summary}
      </p>

      <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
        {project.techStack.slice(0, 3).map((tech) => (
          <span key={tech} className="chip">
            {tech}
          </span>
        ))}
        {extraTech > 0 ? <span className="chip">+{extraTech}</span> : null}
      </div>
    </Link>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { ProjectCard } from "@/components/work/ProjectCard";
import { cn } from "@/lib/utils";
import { categories, type Category, type Project } from "@/types";

type ProjectFilterProps = {
  projects: Project[];
};

type Filter = Category | "all";

function isFilter(value: string): value is Filter {
  return value === "all" || (categories as readonly string[]).includes(value);
}

export function ProjectFilter({ projects }: ProjectFilterProps) {
  const [active, setActive] = useState<Filter>("all");
  const t = useTranslations("work");
  const tCategories = useTranslations("categories");

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get(
      "category",
    );
    if (requested && isFilter(requested)) {
      setActive(requested);
    }
  }, []);

  function select(filter: Filter) {
    setActive(filter);

    const url = new URL(window.location.href);
    if (filter === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", filter);
    window.history.replaceState(null, "", url);
  }

  const filters: Filter[] = ["all", ...categories];
  const filtered =
    active === "all"
      ? projects
      : projects.filter((project) => project.category === active);

  const countFor = (filter: Filter) =>
    filter === "all"
      ? projects.length
      : projects.filter((project) => project.category === filter).length;

  return (
    <div>
      <div
        role="group"
        aria-label={t("filterLabel")}
        className="hide-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {filters.map((filter) => {
          const isActive = active === filter;
          return (
            <button
              key={filter}
              type="button"
              aria-pressed={isActive}
              onClick={() => select(filter)}
              className={cn(
                "chip shrink-0 gap-2 transition-colors duration-200",
                isActive
                  ? "border-ink bg-ink text-paper"
                  : "hover:border-ink hover:text-ink",
              )}
            >
              <span>{tCategories(filter)}</span>
              <span
                className={cn(
                  "text-[10px]",
                  isActive ? "text-paper/60" : "text-muted",
                )}
              >
                {String(countFor(filter)).padStart(2, "0")}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-7 flex items-center justify-between gap-4 border-t border-line pt-4">
        <p className="kicker" aria-live="polite">
          {t("count", { count: filtered.length })}
        </p>
        <span className="kicker hidden sm:block">{tCategories(active)}</span>
      </div>

      <div className="mt-10 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            index={index + 1}
          />
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 text-sm text-muted">{t("empty")}</p>
      ) : null}
    </div>
  );
}

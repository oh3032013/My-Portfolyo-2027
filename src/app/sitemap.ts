import type { MetadataRoute } from "next";

import { siteConfig } from "@/data/site";
import { getProjects } from "@/lib/content";
import { locales } from "@/types";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url.replace(/\/$/, "");
  const lastModified = new Date();
  const projects = await getProjects();

  const home = locales.map((locale) => ({
    url: `${base}/${locale}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 1,
    alternates: {
      languages: Object.fromEntries(
        locales.map((item) => [item, `${base}/${item}`]),
      ),
    },
  }));

  const work = locales.map((locale) => ({
    url: `${base}/${locale}/work`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.8,
    alternates: {
      languages: Object.fromEntries(
        locales.map((item) => [item, `${base}/${item}/work`]),
      ),
    },
  }));

  const projectPages = locales.flatMap((locale) =>
    projects.map((project) => ({
      url: `${base}/${locale}/work/${project.slug}`,
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.7,
      alternates: {
        languages: Object.fromEntries(
          locales.map((item) => [
            item,
            `${base}/${item}/work/${project.slug}`,
          ]),
        ),
      },
    })),
  );

  return [...home, ...work, ...projectPages];
}

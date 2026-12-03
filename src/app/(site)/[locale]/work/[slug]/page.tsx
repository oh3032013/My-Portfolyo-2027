import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ArrowUpRight, Play } from "lucide-react";

import { ProjectCover } from "@/components/work/ProjectCover";
import { Link } from "@/i18n/navigation";
import { getNextProject, getProject, getProjects } from "@/lib/content";
import { localize } from "@/lib/localized";
import { getVimeoEmbedUrl, getYouTubeEmbedUrl } from "@/lib/utils";
import { locales, type Locale } from "@/types";

type ProjectPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const projects = await getProjects();

  return locales.flatMap((locale) =>
    projects.map((project) => ({ locale, slug: project.slug })),
  );
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = await getProject(slug);

  if (!project) return {};

  const translation = localize(project.translations, locale as Locale);
  const languages = Object.fromEntries(
    locales.map((item) => [item, `/${item}/work/${slug}`]),
  );

  return {
    title: translation?.title ?? slug,
    description: translation?.summary,
    alternates: {
      canonical: `/${locale}/work/${slug}`,
      languages,
    },
    openGraph: {
      type: "article",
      title: translation?.title ?? slug,
      description: translation?.summary,
      url: `/${locale}/work/${slug}`,
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const project = await getProject(slug);
  if (!project) notFound();

  const t = await getTranslations("project");
  const tCommon = await getTranslations("common");
  const tCategories = await getTranslations("categories");
  const translation = localize(project.translations, locale as Locale);
  const title = translation?.title ?? slug;
  const next = await getNextProject(project);
  const nextTranslation = localize(next.translations, locale as Locale);
  const embed =
    getYouTubeEmbedUrl(project.videoUrl) ??
    getVimeoEmbedUrl(project.videoUrl);

  const meta = [
    { label: t("year"), value: String(project.year) },
    { label: t("role"), value: translation?.role },
    { label: t("client"), value: translation?.client },
    {
      label: t("stack"),
      value: project.techStack.join(" · "),
    },
  ].filter((item) => item.value);

  const links = [
    { href: project.liveUrl, label: t("live") },
    { href: project.repoUrl, label: t("code") },
    { href: project.videoUrl && !embed ? project.videoUrl : null, label: t("video") },
  ].filter((item) => item.href);

  const schema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: title,
    description: translation?.summary,
    dateCreated: String(project.year),
    keywords: project.techStack.join(", "),
    inLanguage: locale,
  };

  return (
    <article className="pt-[4.5rem]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <div className="container-page">
        <div className="flex items-center justify-between gap-4 border-b border-line py-4">
          <Link
            href="/work"
            className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft
              className="h-3 w-3 transition-transform group-hover:-translate-x-0.5 rtl:-scale-x-100"
              aria-hidden
            />
            {t("allWork")}
          </Link>
          <p className="kicker">
            {tCategories(project.category)}
            <span className="mx-2 text-line-strong" aria-hidden>
              /
            </span>
            {project.year}
          </p>
        </div>

        <header className="pt-[clamp(2.5rem,6vw,5rem)]">
          <p className="kicker flex items-center gap-3">
            <span className="text-accent">
              {String(project.order).padStart(2, "0")}
            </span>
            <span className="h-px w-8 bg-line-strong" aria-hidden />
            <span>{t("overview")}</span>
          </p>
          <h1 className="mt-6 max-w-5xl font-display text-[clamp(3rem,8vw,7.5rem)] leading-[0.9] tracking-[-0.045em]">
            {title}
          </h1>
          <div className="mt-7 grid gap-8 border-t border-line pt-7 md:grid-cols-12">
            <p className="text-[1.05rem] leading-relaxed text-ink-soft md:col-span-7">
              {translation?.summary}
            </p>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 md:col-span-5">
              {meta.map((item) => (
                <div key={item.label}>
                  <dt className="kicker">{item.label}</dt>
                  <dd className="mt-1 text-sm leading-snug">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </header>
      </div>

      <div className="container-page mt-10">
        <ProjectCover
          project={project}
          index={project.order}
          title={title}
          priority
          className="aspect-[16/10] w-full sm:aspect-[16/8]"
          sizes="100vw"
        />
      </div>

      <div className="container-page">
        <div className="grid gap-12 py-[clamp(3rem,7vw,6rem)] lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="kicker">{t("credits")}</p>
              <dl className="mt-4 divide-y divide-line border-y border-line">
                {meta.map((item) => (
                  <div
                    key={item.label}
                    className="grid grid-cols-[5.5rem_1fr] gap-3 py-3"
                  >
                    <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                      {item.label}
                    </dt>
                    <dd className="text-sm leading-snug">{item.value}</dd>
                  </div>
                ))}
                <div className="grid grid-cols-[5.5rem_1fr] gap-3 py-3">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                    {tCommon("status")}
                  </dt>
                  <dd className="flex items-center gap-2 text-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    {tCommon("shipped")}
                  </dd>
                </div>
              </dl>

              {links.length ? (
                <div className="mt-7">
                  <p className="kicker">{t("links")}</p>
                  <ul className="mt-3 space-y-2">
                    {links.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.href ?? "#"}
                          target="_blank"
                          rel="noreferrer"
                          className="group inline-flex items-center gap-2 text-sm text-ink"
                        >
                          <span className="link-underline">{link.label}</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100"
                            aria-hidden
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </aside>

          <div className="lg:col-span-7 lg:col-start-6">
            <p className="kicker">{t("theBrief")}</p>
            <div className="mt-5 space-y-5">
              {(translation?.description ?? []).map((paragraph, index) => (
                <p
                  key={paragraph.slice(0, 24)}
                  className={
                    index === 0
                      ? "text-[1.02rem] leading-[1.8] text-ink"
                      : "text-[0.98rem] leading-[1.8] text-ink-soft"
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {embed ? (
              <div className="mt-10">
                <p className="kicker flex items-center gap-2">
                  <Play className="h-3 w-3 text-accent" aria-hidden />
                  {t("video")}
                </p>
                <div className="mt-3 aspect-video border border-line bg-ink">
                  <iframe
                    src={embed}
                    title={title}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="border-t border-line bg-surface">
        <div className="container-page">
          <Link
            href={`/work/${next.slug}`}
            className="group flex flex-col gap-6 py-12 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="kicker">{t("next")}</p>
              <p className="mt-3 font-display text-[clamp(2rem,4.5vw,3.8rem)] leading-none tracking-[-0.03em] transition-colors group-hover:text-accent">
                {nextTranslation?.title ?? next.slug}
              </p>
            </div>
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-line-strong transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
              <ArrowUpRight
                className="h-5 w-5 rtl:-scale-x-100"
                aria-hidden
              />
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}

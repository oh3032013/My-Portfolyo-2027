import { getLocale, getTranslations } from "next-intl/server";

import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getSiteSettings } from "@/lib/content";
import { localize } from "@/lib/localized";
import type { Locale } from "@/types";

const toolkit: Record<string, string[]> = {
  build: [
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "Tailwind CSS",
    "Supabase",
    "PostgreSQL",
  ],
  intelligence: [
    "Python",
    "PyTorch",
    "OpenAI",
    "pgvector",
    "RAG pipelines",
    "Evaluation",
  ],
  craft: ["Unity", "C#", "Blender", "FMOD", "After Effects", "Figma"],
};

export async function About() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("sections");
  const tAbout = await getTranslations("about");
  const settings = await getSiteSettings();
  const copy = localize(settings.aboutTranslations, locale);
  const principles = ["one", "two", "three", "four"] as const;
  const toolkitGroups = ["build", "intelligence", "craft"] as const;

  return (
    <section id="about" className="section-pad">
      <div className="container-page">
        <SectionHeading
          index={t("aboutIndex")}
          kicker={tAbout("kicker")}
          title={tAbout("title")}
        />

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="space-y-5">
              {(copy?.body ?? []).map((paragraph) => (
                <p
                  key={paragraph.slice(0, 24)}
                  className="text-[0.98rem] leading-[1.75] text-ink-soft"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {copy?.quote ? (
              <blockquote className="mt-10 border-s-2 border-accent ps-5">
                <p className="font-display text-[clamp(1.4rem,2.4vw,2rem)] leading-[1.25] tracking-[-0.01em]">
                  “{copy.quote}”
                </p>
              </blockquote>
            ) : null}
          </div>

          <div className="lg:col-span-5">
            <div className="grid gap-px border border-line bg-line sm:grid-cols-2">
              <div className="bg-paper p-5">
                <p className="kicker">{tAbout("currently")}</p>
                <p className="mt-2 text-sm leading-relaxed">
                  {tAbout("currentlyValue")}
                </p>
              </div>
              <div className="bg-paper p-5">
                <p className="kicker">{tAbout("basedIn")}</p>
                <p className="mt-2 text-sm leading-relaxed">
                  {tAbout("basedInValue")}
                </p>
              </div>
            </div>

            <div className="mt-10">
              <p className="kicker">{tAbout("toolkitKicker")}</p>
              <div className="mt-4 divide-y divide-line border-y border-line">
                {toolkitGroups.map((group) => (
                  <div
                    key={group}
                    className="grid grid-cols-[5.5rem_1fr] gap-3 py-3.5"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      {tAbout(`toolkit.${group}`)}
                    </p>
                    <p className="text-sm leading-relaxed text-ink-soft">
                      {toolkit[group].join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-x-8 gap-y-10 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {principles.map((key, index) => (
            <Reveal key={key} delay={index * 60}>
              <div className="flex h-full flex-col">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-[1.05rem] leading-snug">
                  {tAbout(`principles.${key}Title`)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {tAbout(`principles.${key}Body`)}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

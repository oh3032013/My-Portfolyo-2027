import { getLocale, getTranslations } from "next-intl/server";

import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getSiteSettings } from "@/lib/content";
import { localize } from "@/lib/localized";
import type { Locale } from "@/types";

export async function About() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("sections");
  const tAbout = await getTranslations("about");
  const settings = await getSiteSettings();
  const copy = localize(settings.aboutTranslations, locale);
  const siteCopy = localize(settings.siteCopy, locale);

  const toolkitGroups = [
    {
      key: "build" as const,
      label: siteCopy?.toolkitBuildLabel?.trim() || tAbout("toolkit.build"),
      items: settings.toolkit.build,
    },
    {
      key: "intelligence" as const,
      label:
        siteCopy?.toolkitIntelligenceLabel?.trim() ||
        tAbout("toolkit.intelligence"),
      items: settings.toolkit.intelligence,
    },
    {
      key: "craft" as const,
      label: siteCopy?.toolkitCraftLabel?.trim() || tAbout("toolkit.craft"),
      items: settings.toolkit.craft,
    },
  ];

  const principles = [
    {
      key: "one",
      title: siteCopy?.principle1Title?.trim() || tAbout("principles.oneTitle"),
      body: siteCopy?.principle1Body?.trim() || tAbout("principles.oneBody"),
    },
    {
      key: "two",
      title: siteCopy?.principle2Title?.trim() || tAbout("principles.twoTitle"),
      body: siteCopy?.principle2Body?.trim() || tAbout("principles.twoBody"),
    },
    {
      key: "three",
      title:
        siteCopy?.principle3Title?.trim() || tAbout("principles.threeTitle"),
      body: siteCopy?.principle3Body?.trim() || tAbout("principles.threeBody"),
    },
    {
      key: "four",
      title: siteCopy?.principle4Title?.trim() || tAbout("principles.fourTitle"),
      body: siteCopy?.principle4Body?.trim() || tAbout("principles.fourBody"),
    },
  ];

  return (
    <section id="about" className="section-pad">
      <div className="container-page">
        <SectionHeading
          index={siteCopy?.aboutIndex?.trim() || t("aboutIndex")}
          kicker={copy?.kicker?.trim() || tAbout("kicker")}
          title={copy?.title?.trim() || tAbout("title")}
        />

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="space-y-5">
              {(copy?.body ?? []).map((paragraph, idx) => (
                <p
                  key={`${idx}-${paragraph.slice(0, 24)}`}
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
                <p className="kicker">
                  {siteCopy?.aboutCurrentlyLabel?.trim() || tAbout("currently")}
                </p>
                <p className="mt-2 text-sm leading-relaxed">
                  {siteCopy?.aboutCurrentlyValue?.trim() ||
                    tAbout("currentlyValue")}
                </p>
              </div>
              <div className="bg-paper p-5">
                <p className="kicker">
                  {siteCopy?.aboutBasedInLabel?.trim() || tAbout("basedIn")}
                </p>
                <p className="mt-2 text-sm leading-relaxed">
                  {siteCopy?.aboutBasedInValue?.trim() || tAbout("basedInValue")}
                </p>
              </div>
            </div>

            <div className="mt-10">
              <p className="kicker">
                {siteCopy?.toolkitKicker?.trim() || tAbout("toolkitKicker")}
              </p>
              <div className="mt-4 divide-y divide-line border-y border-line">
                {toolkitGroups.map((group) => (
                  <div
                    key={group.key}
                    className="grid grid-cols-[5.5rem_1fr] gap-3 py-3.5"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      {group.label}
                    </p>
                    <p className="text-sm leading-relaxed text-ink-soft">
                      {group.items.join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-x-8 gap-y-10 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {principles.map((item, index) => (
            <Reveal key={item.key} delay={index * 60}>
              <div className="flex h-full flex-col">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-[1.05rem] leading-snug">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

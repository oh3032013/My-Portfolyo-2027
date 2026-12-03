import { ArrowDown, ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { siteConfig } from "@/data/site";
import { Link } from "@/i18n/navigation";
import { getSiteSettings } from "@/lib/content";
import { localize } from "@/lib/localized";
import { localeMeta, type Locale } from "@/types";

export async function Hero() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("hero");
  const tCommon = await getTranslations("common");
  const settings = await getSiteSettings();
  const copy = localize(settings.heroTranslations, locale);
  const cvUrl = settings.cvPdfUrl ?? siteConfig.cvUrl;

  const stats = [
    { label: t("statOne"), value: t("statOneValue") },
    { label: t("statTwo"), value: t("statTwoValue") },
    { label: t("statThree"), value: t("statThreeValue") },
  ];

  return (
    <section
      id="top"
      className="relative overflow-hidden pt-[4.5rem]"
      aria-labelledby="hero-title"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-grid opacity-[0.35] [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]"
        aria-hidden
      />

      <div className="container-page relative">
        <div className="flex items-center justify-between gap-4 border-b border-line py-4">
          <p className="kicker flex items-center gap-2.5">
            <span className="animate-pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-accent" />
            {copy?.eyebrow ?? t("locationNote")}
          </p>
          <p className="kicker hidden sm:block">{t("indexLabel")}</p>
        </div>

        <div className="grid gap-10 pt-[clamp(3rem,7vw,6rem)] lg:grid-cols-12">
          <div className="lg:col-span-9">
            <h1
              id="hero-title"
              className="font-display text-[clamp(3.2rem,9.2vw,8.4rem)] leading-[0.9] tracking-[-0.04em]"
            >
              <span className="block">{copy?.titleTop ?? "I build digital"}</span>
              <span className="block ps-[clamp(0rem,6vw,5rem)]">
                {copy?.titleMiddle ?? "things that"}
              </span>
              <span className="block italic text-accent">
                {copy?.titleAccent ?? "actually work."}
              </span>
            </h1>
          </div>

          <div className="flex flex-col justify-end gap-6 lg:col-span-3 lg:pb-3">
            <p className="max-w-sm text-[0.95rem] leading-relaxed text-ink-soft">
              {copy?.description}
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/#work" className="btn btn-primary">
                {tCommon("viewWork")}
                <ArrowDown className="h-3.5 w-3.5" aria-hidden />
              </Link>
              <a
                href={cvUrl}
                download
                className="btn btn-ghost"
                hrefLang={locale}
              >
                {tCommon("downloadCv")}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 border-y border-line">
          <dl className="grid gap-px bg-line sm:grid-cols-3">
            <div className="bg-paper p-4">
              <dt className="kicker">{t("location")}</dt>
              <dd className="mt-2 flex items-center gap-2 text-sm">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
                {localeMeta[locale].native} · GMT+2
              </dd>
            </div>
            <div className="bg-paper p-4">
              <dt className="kicker">{t("focusLabel")}</dt>
              <dd className="mt-2 text-sm">{t("focusValue")}</dd>
            </div>
            <div className="bg-paper p-4">
              <dt className="kicker">{t("stackLabel")}</dt>
              <dd className="mt-2 font-mono text-[11px] leading-relaxed text-ink-soft">
                {t("stackValue")}
              </dd>
            </div>
          </dl>
          <dl className="grid grid-cols-3 gap-px border-t border-line bg-line">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-paper p-4">
                <dt className="font-mono text-[9px] uppercase leading-tight tracking-[0.12em] text-muted">
                  {stat.label}
                </dt>
                <dd className="mt-1 font-display text-2xl leading-none">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex items-center justify-between gap-4 py-5">
          <a
            href="#work"
            className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-ink"
          >
            {tCommon("scroll")}
            <ArrowDown
              className="h-3 w-3 transition-transform group-hover:translate-y-0.5"
              aria-hidden
            />
          </a>
          <a
            href={siteConfig.bookingUrl}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-ink"
          >
            {tCommon("startConversation")}
            <ArrowUpRight
              className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100"
              aria-hidden
            />
          </a>
        </div>
      </div>
    </section>
  );
}

import { ArrowUp, ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { sectionLinks } from "@/components/layout/nav-items";
import { getSiteName } from "@/data/site";
import { Link } from "@/i18n/navigation";
import { getSiteSettings } from "@/lib/content";
import { localeMeta, locales, type Locale } from "@/types";

const socialLabels: Record<string, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  x: "X",
  whatsapp: "WhatsApp",
};

export async function Footer() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("footer");
  const tNav = await getTranslations("nav");
  const name = getSiteName(locale);
  const year = new Date().getFullYear();
  const settings = await getSiteSettings();
  const socials = Object.entries(settings.socialLinks).filter(
    (entry): entry is [string, string] => Boolean(entry[1]),
  );

  return (
    <footer className="border-t border-line bg-surface">
      <div className="container-page">
        <div className="flex flex-col gap-10 py-14 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center bg-ink font-mono text-[11px] font-semibold text-paper">
                YA
              </span>
              <span className="font-display text-xl tracking-[-0.01em]">
                {name}
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {t("tagline")}
            </p>
            <a
              href={`mailto:${settings.email}`}
              className="link-underline mt-5 inline-block font-mono text-xs text-ink"
            >
              {settings.email}
            </a>
          </div>

          <div className="grid flex-1 grid-cols-2 gap-8 sm:grid-cols-3 md:max-w-2xl">
            <nav aria-label={t("sitemap")}>
              <h2 className="kicker">{t("sitemap")}</h2>
              <ul className="mt-4 space-y-2.5">
                {sectionLinks.map((item) => (
                  <li key={item.key}>
                    <Link
                      href={`/${item.href}`}
                      className="link-underline text-sm text-ink-soft hover:text-ink"
                    >
                      {tNav(item.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h2 className="kicker">{t("languages")}</h2>
              <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2.5 sm:grid-cols-1">
                {locales.map((item) => (
                  <li key={item}>
                    <Link
                      href="/"
                      locale={item}
                      lang={item}
                      hrefLang={item}
                      aria-current={item === locale ? "true" : undefined}
                      className="text-sm text-ink-soft transition-colors hover:text-ink aria-[current=true]:text-accent"
                    >
                      {localeMeta[item].native}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h2 className="kicker">{t("elsewhere")}</h2>
              <ul className="mt-4 space-y-2.5">
                {socials.map(([key, url]) => (
                  <li key={key}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-ink"
                    >
                      {socialLabels[key] ?? key}
                      <ArrowUpRight
                        className="h-3 w-3 opacity-50 transition-opacity group-hover:opacity-100 rtl:-scale-x-100"
                        aria-hidden
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-line py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            © {year} {name}. {t("rights")}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              {t("built")}
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              {t("stack")}
            </p>
            <a
              href="#top"
              className="group inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink transition-colors hover:text-accent"
            >
              {t("backToTop")}
              <ArrowUp
                className="h-3 w-3 transition-transform group-hover:-translate-y-0.5"
                aria-hidden
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

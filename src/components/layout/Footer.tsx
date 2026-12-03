import { ArrowUp, ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { sectionLinks } from "@/components/layout/nav-items";
import { getSiteName } from "@/data/site";
import { Link } from "@/i18n/navigation";
import { getSiteSettings } from "@/lib/content";
import { localize } from "@/lib/localized";
import { localeMeta, locales, type Locale, type SiteSettings } from "@/types";

const socialLabels: Record<string, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  x: "X",
  whatsapp: "WhatsApp",
};

export async function Footer({
  settings: providedSettings,
}: {
  settings?: SiteSettings;
} = {}) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("footer");
  const tNav = await getTranslations("nav");
  const settings = providedSettings ?? (await getSiteSettings());
  const copy = localize(settings.siteCopy, locale);
  const name = copy?.siteName?.trim() || getSiteName(locale);
  const monogram = settings.brand.monogram.trim() || "OH";
  const year = new Date().getFullYear();

  const navLabels: Record<(typeof sectionLinks)[number]["key"], string> = {
    work: copy?.navWork?.trim() || tNav("work"),
    about: copy?.navAbout?.trim() || tNav("about"),
    credentials: copy?.navCredentials?.trim() || tNav("credentials"),
    contact: copy?.navContact?.trim() || tNav("contact"),
  };

  const socials = [
    ...Object.entries(settings.socialLinks)
      .filter((entry): entry is [string, string] => Boolean(entry[1]))
      .map(([key, url]) => ({
        key,
        label: socialLabels[key] ?? key,
        url,
      })),
    ...settings.brand.customSocials.map((item, idx) => ({
      key: `custom-${idx}-${item.label}`,
      label: item.label,
      url: item.url,
    })),
  ];

  const sitemapHeading = copy?.footerSitemapHeading?.trim() || t("sitemap");
  const languagesHeading = copy?.footerLanguagesHeading?.trim() || t("languages");
  const elsewhereHeading = copy?.footerElsewhereHeading?.trim() || t("elsewhere");
  const tagline = copy?.footerTagline?.trim() || t("tagline");
  const rights = copy?.footerRights?.trim() || t("rights");
  const built = copy?.footerBuilt ?? t("built");
  const stack = copy?.footerStack ?? t("stack");
  const backToTop = copy?.footerBackToTop?.trim() || t("backToTop");

  return (
    <footer className="border-t border-line bg-surface">
      <div className="container-page">
        <div className="flex flex-col gap-10 py-14 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center bg-ink font-mono text-[11px] font-semibold text-paper">
                {monogram}
              </span>
              <span className="font-display text-xl tracking-[-0.01em]">
                {name}
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {tagline}
            </p>
            <a
              href={`mailto:${settings.email}`}
              className="link-underline mt-5 inline-block font-mono text-xs text-ink"
            >
              {settings.email}
            </a>
          </div>

          <div className="grid flex-1 grid-cols-2 gap-8 sm:grid-cols-3 md:max-w-2xl">
            <nav aria-label={sitemapHeading}>
              <h2 className="kicker">{sitemapHeading}</h2>
              <ul className="mt-4 space-y-2.5">
                {sectionLinks.map((item) => (
                  <li key={item.key}>
                    <Link
                      href={`/${item.href}`}
                      className="link-underline text-sm text-ink-soft hover:text-ink"
                    >
                      {navLabels[item.key]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h2 className="kicker">{languagesHeading}</h2>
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
              <h2 className="kicker">{elsewhereHeading}</h2>
              <ul className="mt-4 space-y-2.5">
                {socials.map((item) => (
                  <li key={item.key}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-ink"
                    >
                      {item.label}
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
            © {year} {name}. {rights}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {built ? (
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                {built}
              </p>
            ) : null}
            {stack ? (
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                {stack}
              </p>
            ) : null}
            <a
              href="#top"
              className="group inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink transition-colors hover:text-accent"
            >
              {backToTop}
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

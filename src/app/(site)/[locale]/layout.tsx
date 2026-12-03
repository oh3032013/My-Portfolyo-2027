import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import { notFound } from "next/navigation";

import "../../globals.css";

import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { getSiteName, siteConfig } from "@/data/site";
import { routing } from "@/i18n/routing";
import { getSiteSettings } from "@/lib/content";
import { fontVariables } from "@/lib/fonts";
import { localize } from "@/lib/localized";
import {
  DEFAULT_BRAND_SETTINGS,
  getReadableInkForHex,
  sanitizeHexColor,
} from "@/lib/site-defaults";
import { themeScript } from "@/lib/theme-script";
import { localeMeta, locales, type Locale } from "@/types";

export const revalidate = 600;

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2efe7" },
    { media: "(prefers-color-scheme: dark)", color: "#12110e" },
  ],
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "meta" });
  const settings = await getSiteSettings();
  const copy = localize(settings.siteCopy, locale as Locale);
  const name = copy?.siteName?.trim() || getSiteName(locale);
  const title = copy?.metaTitle?.trim() || t("title");
  const description = copy?.metaDescription?.trim() || t("description");
  const languages = Object.fromEntries(
    routing.locales.map((item) => [item, `/${item}`]),
  );

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: title,
      template: `%s — ${name}`,
    },
    description,
    applicationName: name,
    authors: [{ name, url: siteConfig.url }],
    creator: name,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ...languages,
        "x-default": `/${routing.defaultLocale}`,
      },
    },
    openGraph: {
      type: "website",
      locale,
      url: `/${locale}`,
      siteName: name,
      title,
      description,
      images: [
        {
          url: `/${locale}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: t("ogAlt"),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/${locale}/opengraph-image`],
    },
    icons: {
      icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
      apple: "/favicon.svg",
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages();
  const t = await getTranslations({ locale, namespace: "nav" });
  const settings = await getSiteSettings();
  const copy = localize(settings.siteCopy, locale);
  const name = copy?.siteName?.trim() || getSiteName(locale);
  const dir = localeMeta[locale].dir;

  const customThemeVars: Record<string, string> = {};
  const accentLight = sanitizeHexColor(
    settings.brand.accentLight,
    DEFAULT_BRAND_SETTINGS.accentLight,
  );
  const accentDark = sanitizeHexColor(
    settings.brand.accentDark,
    DEFAULT_BRAND_SETTINGS.accentDark,
  );
  const paperLight = sanitizeHexColor(
    settings.brand.paperLight,
    DEFAULT_BRAND_SETTINGS.paperLight,
  );
  const paperDark = sanitizeHexColor(
    settings.brand.paperDark,
    DEFAULT_BRAND_SETTINGS.paperDark,
  );

  if (accentLight !== DEFAULT_BRAND_SETTINGS.accentLight) {
    customThemeVars["--cms-accent-light"] = accentLight;
    customThemeVars["--cms-accent-ink-light"] = getReadableInkForHex(accentLight);
  }
  if (accentDark !== DEFAULT_BRAND_SETTINGS.accentDark) {
    customThemeVars["--cms-accent-dark"] = accentDark;
    customThemeVars["--cms-accent-ink-dark"] = getReadableInkForHex(accentDark);
  }
  if (paperLight !== DEFAULT_BRAND_SETTINGS.paperLight) {
    customThemeVars["--cms-paper-light"] = paperLight;
  }
  if (paperDark !== DEFAULT_BRAND_SETTINGS.paperDark) {
    customThemeVars["--cms-paper-dark"] = paperDark;
  }

  const sameAs = [
    ...Object.values(settings.socialLinks).filter(Boolean),
    ...settings.brand.customSocials.map((s) => s.url).filter(Boolean),
  ];

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    url: siteConfig.url,
    email: settings.email || siteConfig.email,
    jobTitle: "Full-stack developer",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Cairo",
      addressCountry: "EG",
    },
    sameAs,
  };

  return (
    <html
      lang={locale}
      dir={dir}
      suppressHydrationWarning
      className={fontVariables}
      style={customThemeVars as CSSProperties}
    >
      <head>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
      </head>
      <body className="min-h-dvh bg-paper text-ink antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[120] focus:bg-ink focus:px-4 focus:py-3 focus:font-mono focus:text-xs focus:uppercase focus:tracking-widest focus:text-paper"
        >
          {t("skip")}
        </a>
        <NextIntlClientProvider messages={messages}>
          <Header
            email={settings.email}
            bookingUrl={settings.bookingUrl}
            brand={settings.brand}
            copy={copy}
          />
          <main id="main">{children}</main>
          <Footer settings={settings} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

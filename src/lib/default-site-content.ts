import "server-only";

import arMessages from "../../messages/ar.json";
import deMessages from "../../messages/de.json";
import enMessages from "../../messages/en.json";
import esMessages from "../../messages/es.json";
import frMessages from "../../messages/fr.json";
import hiMessages from "../../messages/hi.json";
import jaMessages from "../../messages/ja.json";
import ruMessages from "../../messages/ru.json";
import trMessages from "../../messages/tr.json";
import zhMessages from "../../messages/zh.json";

import { siteConfig, siteSettings as baseSiteSettings } from "@/data/site";
import {
  DEFAULT_BRAND_SETTINGS,
  DEFAULT_TOOLKIT,
  sanitizeHexColor,
} from "@/lib/site-defaults";
import {
  localeMeta,
  locales,
  type Locale,
  type Localized,
  type SiteBrandSettings,
  type SiteLocaleCopy,
  type SiteSettings,
  type SiteToolkitSettings,
} from "@/types";

export const CMS_EXTENSION_KEY = "__cms";

type RawMessages = typeof enMessages;

const messageBundles: Record<Locale, RawMessages> = {
  en: enMessages,
  ar: arMessages,
  fr: frMessages,
  es: esMessages,
  de: deMessages,
  ru: ruMessages,
  tr: trMessages,
  zh: zhMessages,
  ja: jaMessages,
  hi: hiMessages,
};

export function buildDefaultLocaleCopy(locale: Locale): SiteLocaleCopy {
  const m = messageBundles[locale] ?? enMessages;
  const fallbackName = siteConfig.name[locale] ?? siteConfig.name.en ?? "Omar Hesham";

  return {
    siteName: fallbackName,
    availability: m.common.available,
    navWork: m.nav.work,
    navAbout: m.nav.about,
    navCredentials: m.nav.credentials,
    navContact: m.nav.contact,
    startConversation: m.common.startConversation,
    viewWork: m.common.viewWork,
    viewAll: m.common.viewAll,
    downloadCv: m.common.downloadCv,
    scroll: m.common.scroll,
    heroIndexLabel: m.hero.indexLabel,
    heroLocationLabel: m.hero.location,
    heroLocationValue: `${localeMeta[locale].native} · GMT+2`,
    heroFocusLabel: m.hero.focusLabel,
    heroFocusValue: m.hero.focusValue,
    heroStackLabel: m.hero.stackLabel,
    heroStackValue: m.hero.stackValue,
    stat1Label: m.hero.statOne,
    stat1Value: m.hero.statOneValue,
    stat2Label: m.hero.statTwo,
    stat2Value: m.hero.statTwoValue,
    stat3Label: m.hero.statThree,
    stat3Value: m.hero.statThreeValue,
    marqueeItems: [
      m.marquee.web,
      m.marquee.apps,
      m.marquee.games,
      m.marquee.ai,
      m.marquee.automation,
      m.marquee.video,
    ],
    workIndex: m.sections.workIndex,
    workKicker: m.sections.workKicker,
    workTitle: m.sections.workTitle,
    workDescription: m.sections.workDescription,
    archiveIndex: "01.5",
    archiveKicker: m.sections.archiveKicker,
    archiveTitle: m.sections.archiveTitle,
    archiveDescription: m.sections.archiveDescription,
    aboutIndex: m.sections.aboutIndex,
    aboutCurrentlyLabel: m.about.currently,
    aboutCurrentlyValue: m.about.currentlyValue,
    aboutBasedInLabel: m.about.basedIn,
    aboutBasedInValue: m.about.basedInValue,
    toolkitKicker: m.about.toolkitKicker,
    toolkitBuildLabel: m.about.toolkit.build,
    toolkitIntelligenceLabel: m.about.toolkit.intelligence,
    toolkitCraftLabel: m.about.toolkit.craft,
    principlesKicker: m.about.principlesKicker,
    principle1Title: m.about.principles.oneTitle,
    principle1Body: m.about.principles.oneBody,
    principle2Title: m.about.principles.twoTitle,
    principle2Body: m.about.principles.twoBody,
    principle3Title: m.about.principles.threeTitle,
    principle3Body: m.about.principles.threeBody,
    principle4Title: m.about.principles.fourTitle,
    principle4Body: m.about.principles.fourBody,
    credentialsIndex: m.sections.credentialsIndex,
    credentialsKicker: m.credentials.kicker,
    credentialsTitle: m.credentials.title,
    credentialsDescription: m.credentials.description,
    certificationsHeading: m.credentials.certifications,
    eventsHeading: m.credentials.events,
    verifyCredential: m.credentials.verify,
    noEventsText: m.credentials.noEvents,
    contactIndex: m.sections.contactIndex,
    contactKicker: m.contact.kicker,
    contactTitle: m.contact.title,
    contactDescription: m.contact.description,
    contactEmailLabel: m.contact.emailLabel,
    contactBookingLabel: m.contact.bookingLabel,
    contactSocialsLabel: m.contact.socialsLabel,
    formSubmitLabel: m.contact.form.submit,
    formPrivacyNote: m.contact.form.privacy,
    formSuccessMessage: m.contact.form.success,
    footerTagline: m.footer.tagline,
    footerBuilt: m.footer.built,
    footerStack: m.footer.stack,
    footerRights: m.footer.rights,
    footerSitemapHeading: m.footer.sitemap,
    footerLanguagesHeading: m.footer.languages,
    footerElsewhereHeading: m.footer.elsewhere,
    footerBackToTop: m.footer.backToTop,
    metaTitle: m.meta.title,
    metaDescription: m.meta.description,
  };
}

export function buildDefaultSiteCopyMap(): Record<Locale, SiteLocaleCopy> {
  return Object.fromEntries(
    locales.map((loc) => [loc, buildDefaultLocaleCopy(loc)]),
  ) as Record<Locale, SiteLocaleCopy>;
}

function mergeLocaleCopy(
  locale: Locale,
  override?: Partial<SiteLocaleCopy> | null,
): SiteLocaleCopy {
  const defaults = buildDefaultLocaleCopy(locale);
  if (!override) return defaults;

  const merged = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof SiteLocaleCopy)[]) {
    const val = override[key];
    if (key === "marqueeItems") {
      if (Array.isArray(val) && val.length > 0) {
        merged.marqueeItems = val.map((item) => String(item));
      }
    } else if (typeof val === "string") {
      (merged as Record<string, unknown>)[key] = val;
    }
  }
  return merged;
}

export type PersistedCmsExtension = {
  brand?: Partial<SiteBrandSettings>;
  toolkit?: Partial<SiteToolkitSettings>;
  siteCopy?: Partial<Record<Locale, Partial<SiteLocaleCopy>>>;
};

export function extractCmsExtension(rawAbout: unknown): {
  cleanAbout: SiteSettings["aboutTranslations"];
  cms: PersistedCmsExtension | null;
} {
  if (!rawAbout || typeof rawAbout !== "object" || Array.isArray(rawAbout)) {
    return {
      cleanAbout: structuredClone(baseSiteSettings.aboutTranslations),
      cms: null,
    };
  }

  const record = rawAbout as Record<string, unknown>;
  const rawCms = record[CMS_EXTENSION_KEY];
  const cleanEntries: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(record)) {
    if (key === CMS_EXTENSION_KEY) continue;
    cleanEntries[key] = value;
  }

  return {
    cleanAbout: {
      ...baseSiteSettings.aboutTranslations,
      ...(cleanEntries as SiteSettings["aboutTranslations"]),
    },
    cms:
      rawCms && typeof rawCms === "object" && !Array.isArray(rawCms)
        ? (rawCms as PersistedCmsExtension)
        : null,
  };
}

export function hydrateSiteSettings(input?: {
  email?: string | null;
  cvPdfUrl?: string | null;
  bookingUrl?: string | null;
  socialLinks?: SiteSettings["socialLinks"] | null;
  heroTranslations?: SiteSettings["heroTranslations"] | null;
  aboutTranslations?: unknown;
  brand?: Partial<SiteBrandSettings> | null;
  toolkit?: Partial<SiteToolkitSettings> | null;
  siteCopy?: Localized<Partial<SiteLocaleCopy>> | null;
}): SiteSettings {
  const { cleanAbout, cms } = extractCmsExtension(input?.aboutTranslations);
  const rawBrand = input?.brand ?? cms?.brand;
  const rawToolkit = input?.toolkit ?? cms?.toolkit;
  const rawSiteCopy = input?.siteCopy ?? cms?.siteCopy;

  const brand: SiteBrandSettings = {
    monogram:
      typeof rawBrand?.monogram === "string" && rawBrand.monogram.trim()
        ? rawBrand.monogram.trim().slice(0, 6)
        : DEFAULT_BRAND_SETTINGS.monogram,
    accentLight: sanitizeHexColor(
      rawBrand?.accentLight,
      DEFAULT_BRAND_SETTINGS.accentLight,
    ),
    accentDark: sanitizeHexColor(
      rawBrand?.accentDark,
      DEFAULT_BRAND_SETTINGS.accentDark,
    ),
    paperLight: sanitizeHexColor(
      rawBrand?.paperLight,
      DEFAULT_BRAND_SETTINGS.paperLight,
    ),
    paperDark: sanitizeHexColor(
      rawBrand?.paperDark,
      DEFAULT_BRAND_SETTINGS.paperDark,
    ),
    showAvailability:
      typeof rawBrand?.showAvailability === "boolean"
        ? rawBrand.showAvailability
        : DEFAULT_BRAND_SETTINGS.showAvailability,
    showHeroGrid:
      typeof rawBrand?.showHeroGrid === "boolean"
        ? rawBrand.showHeroGrid
        : DEFAULT_BRAND_SETTINGS.showHeroGrid,
    visibility: {
      marquee:
        rawBrand?.visibility?.marquee ?? DEFAULT_BRAND_SETTINGS.visibility.marquee,
      featuredWork:
        rawBrand?.visibility?.featuredWork ??
        DEFAULT_BRAND_SETTINGS.visibility.featuredWork,
      archive:
        rawBrand?.visibility?.archive ?? DEFAULT_BRAND_SETTINGS.visibility.archive,
      about:
        rawBrand?.visibility?.about ?? DEFAULT_BRAND_SETTINGS.visibility.about,
      credentials:
        rawBrand?.visibility?.credentials ??
        DEFAULT_BRAND_SETTINGS.visibility.credentials,
      contact:
        rawBrand?.visibility?.contact ?? DEFAULT_BRAND_SETTINGS.visibility.contact,
    },
    customSocials: Array.isArray(rawBrand?.customSocials)
      ? rawBrand.customSocials
          .filter(
            (item): item is { label: string; url: string } =>
              Boolean(item && typeof item.label === "string" && typeof item.url === "string"),
          )
          .map((item) => ({
            label: item.label.trim().slice(0, 40),
            url: item.url.trim().slice(0, 2000),
          }))
          .filter((item) => item.label && item.url)
      : [],
  };

  const toolkit: SiteToolkitSettings = {
    build: Array.isArray(rawToolkit?.build)
      ? rawToolkit.build.map(String).filter(Boolean)
      : [...DEFAULT_TOOLKIT.build],
    intelligence: Array.isArray(rawToolkit?.intelligence)
      ? rawToolkit.intelligence.map(String).filter(Boolean)
      : [...DEFAULT_TOOLKIT.intelligence],
    craft: Array.isArray(rawToolkit?.craft)
      ? rawToolkit.craft.map(String).filter(Boolean)
      : [...DEFAULT_TOOLKIT.craft],
  };

  const siteCopy = Object.fromEntries(
    locales.map((loc) => [loc, mergeLocaleCopy(loc, rawSiteCopy?.[loc])]),
  ) as Record<Locale, SiteLocaleCopy>;

  return {
    email: input?.email || baseSiteSettings.email,
    cvPdfUrl: input?.cvPdfUrl ?? baseSiteSettings.cvPdfUrl,
    bookingUrl: input?.bookingUrl ?? baseSiteSettings.bookingUrl,
    socialLinks: {
      ...baseSiteSettings.socialLinks,
      ...(input?.socialLinks ?? {}),
    },
    heroTranslations: {
      ...baseSiteSettings.heroTranslations,
      ...(input?.heroTranslations ?? {}),
    },
    aboutTranslations: cleanAbout,
    brand,
    toolkit,
    siteCopy,
  };
}

export function packAboutTranslationsWithCms(settings: SiteSettings) {
  return {
    ...settings.aboutTranslations,
    [CMS_EXTENSION_KEY]: {
      brand: settings.brand,
      toolkit: settings.toolkit,
      siteCopy: settings.siteCopy,
    } satisfies PersistedCmsExtension,
  };
}

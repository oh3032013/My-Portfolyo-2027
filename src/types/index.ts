export const locales = [
  "en",
  "ar",
  "fr",
  "es",
  "de",
  "ru",
  "tr",
  "zh",
  "ja",
  "hi",
] as const;

export type Locale = (typeof locales)[number];

export const localeMeta: Record<
  Locale,
  { native: string; english: string; dir: "ltr" | "rtl"; short: string }
> = {
  en: { native: "English", english: "English", dir: "ltr", short: "EN" },
  ar: { native: "العربية", english: "Arabic", dir: "rtl", short: "AR" },
  fr: { native: "Français", english: "French", dir: "ltr", short: "FR" },
  es: { native: "Español", english: "Spanish", dir: "ltr", short: "ES" },
  de: { native: "Deutsch", english: "German", dir: "ltr", short: "DE" },
  ru: { native: "Русский", english: "Russian", dir: "ltr", short: "RU" },
  tr: { native: "Türkçe", english: "Turkish", dir: "ltr", short: "TR" },
  zh: { native: "中文", english: "Chinese", dir: "ltr", short: "ZH" },
  ja: { native: "日本語", english: "Japanese", dir: "ltr", short: "JA" },
  hi: { native: "हिन्दी", english: "Hindi", dir: "ltr", short: "HI" },
};

export const categories = [
  "web",
  "apps",
  "games",
  "ai",
  "automation",
  "video",
] as const;

export type Category = (typeof categories)[number];

export type Localized<T> = Partial<Record<Locale, T>>;

export type ProjectTranslation = {
  title: string;
  summary: string;
  description: string[];
  role?: string;
  client?: string;
};

export type ArtworkTheme =
  | "clay"
  | "moss"
  | "sky"
  | "sun"
  | "ink"
  | "rose";

export type ArtworkPattern =
  | "orbit"
  | "grid"
  | "stripes"
  | "blocks"
  | "wave"
  | "type";

export type Project = {
  id: string;
  slug: string;
  category: Category;
  featured: boolean;
  order: number;
  year: number;
  techStack: string[];
  thumbnailUrl?: string | null;
  videoUrl?: string | null;
  liveUrl?: string | null;
  repoUrl?: string | null;
  translations: Localized<ProjectTranslation>;
  art: {
    theme: ArtworkTheme;
    pattern: ArtworkPattern;
    glyph: string;
  };
};

export type Certification = {
  id: string;
  issuer: string;
  issueDate: string;
  credentialUrl?: string | null;
  imageUrl?: string | null;
  isSelected: boolean;
  translations: Localized<{ title: string }>;
};

export type EventRole = "attendee" | "speaker" | "organizer";

export type PortfolioEvent = {
  id: string;
  eventDate: string;
  role: EventRole;
  linkUrl?: string | null;
  location?: string;
  translations: Localized<{ title: string; description?: string }>;
};

export type SiteBrandSettings = {
  monogram: string;
  accentLight: string;
  accentDark: string;
  paperLight: string;
  paperDark: string;
  showAvailability: boolean;
  showHeroGrid: boolean;
  visibility: {
    marquee: boolean;
    featuredWork: boolean;
    archive: boolean;
    about: boolean;
    credentials: boolean;
    contact: boolean;
  };
  customSocials: Array<{ label: string; url: string }>;
};

export type SiteToolkitSettings = {
  build: string[];
  intelligence: string[];
  craft: string[];
};

export type SiteLocaleCopy = {
  siteName: string;
  availability: string;
  navWork: string;
  navAbout: string;
  navCredentials: string;
  navContact: string;
  startConversation: string;
  viewWork: string;
  viewAll: string;
  downloadCv: string;
  scroll: string;
  heroIndexLabel: string;
  heroLocationLabel: string;
  heroLocationValue: string;
  heroFocusLabel: string;
  heroFocusValue: string;
  heroStackLabel: string;
  heroStackValue: string;
  stat1Label: string;
  stat1Value: string;
  stat2Label: string;
  stat2Value: string;
  stat3Label: string;
  stat3Value: string;
  marqueeItems: string[];
  workIndex: string;
  workKicker: string;
  workTitle: string;
  workDescription: string;
  archiveIndex: string;
  archiveKicker: string;
  archiveTitle: string;
  archiveDescription: string;
  aboutIndex: string;
  aboutCurrentlyLabel: string;
  aboutCurrentlyValue: string;
  aboutBasedInLabel: string;
  aboutBasedInValue: string;
  toolkitKicker: string;
  toolkitBuildLabel: string;
  toolkitIntelligenceLabel: string;
  toolkitCraftLabel: string;
  principlesKicker: string;
  principle1Title: string;
  principle1Body: string;
  principle2Title: string;
  principle2Body: string;
  principle3Title: string;
  principle3Body: string;
  principle4Title: string;
  principle4Body: string;
  credentialsIndex: string;
  credentialsKicker: string;
  credentialsTitle: string;
  credentialsDescription: string;
  certificationsHeading: string;
  eventsHeading: string;
  verifyCredential: string;
  noEventsText: string;
  contactIndex: string;
  contactKicker: string;
  contactTitle: string;
  contactDescription: string;
  contactEmailLabel: string;
  contactBookingLabel: string;
  contactSocialsLabel: string;
  formSubmitLabel: string;
  formPrivacyNote: string;
  formSuccessMessage: string;
  footerTagline: string;
  footerBuilt: string;
  footerStack: string;
  footerRights: string;
  footerSitemapHeading: string;
  footerLanguagesHeading: string;
  footerElsewhereHeading: string;
  footerBackToTop: string;
  metaTitle: string;
  metaDescription: string;
};

export type SiteSettings = {
  email: string;
  cvPdfUrl?: string | null;
  bookingUrl?: string | null;
  socialLinks: {
    github?: string;
    linkedin?: string;
    youtube?: string;
    whatsapp?: string;
    x?: string;
  };
  heroTranslations: Localized<{
    eyebrow: string;
    titleTop: string;
    titleMiddle: string;
    titleAccent: string;
    description: string;
  }>;
  aboutTranslations: Localized<{
    kicker: string;
    title: string;
    body: string[];
    quote: string;
  }>;
  brand: SiteBrandSettings;
  toolkit: SiteToolkitSettings;
  siteCopy: Localized<SiteLocaleCopy>;
};

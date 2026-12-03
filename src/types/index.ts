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
};

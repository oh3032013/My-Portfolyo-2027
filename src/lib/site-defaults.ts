import type {
  SiteBrandSettings,
  SiteLocaleCopy,
  SiteToolkitSettings,
} from "@/types";

export const DEFAULT_BRAND_SETTINGS: SiteBrandSettings = {
  monogram: "OH",
  accentLight: "#b83a18",
  accentDark: "#ff6b3d",
  paperLight: "#f2efe7",
  paperDark: "#12110e",
  showAvailability: true,
  showHeroGrid: true,
  visibility: {
    marquee: true,
    featuredWork: true,
    archive: true,
    about: true,
    credentials: true,
    contact: true,
  },
  customSocials: [],
};

export const DEFAULT_TOOLKIT: SiteToolkitSettings = {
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

export const ACCENT_PRESETS = [
  {
    name: "Terracotta (Default)",
    light: "#b83a18",
    dark: "#ff6b3d",
  },
  {
    name: "Cobalt Ink",
    light: "#1d4ed8",
    dark: "#60a5fa",
  },
  {
    name: "Forest Moss",
    light: "#166534",
    dark: "#4ade80",
  },
  {
    name: "Amber Ochre",
    light: "#b45309",
    dark: "#fbbf24",
  },
  {
    name: "Plum Violet",
    light: "#7e22ce",
    dark: "#c084fc",
  },
  {
    name: "Crimson Rose",
    light: "#be123c",
    dark: "#fb7185",
  },
] as const;

export const PAPER_PRESETS = [
  {
    name: "Warm Newsprint (Default)",
    light: "#f2efe7",
    dark: "#12110e",
  },
  {
    name: "Alabaster Pure",
    light: "#f7f7f5",
    dark: "#0d0d0f",
  },
  {
    name: "Sage Parchment",
    light: "#eef2ec",
    dark: "#0f1411",
  },
  {
    name: "Cool Slate",
    light: "#eef1f6",
    dark: "#0f1218",
  },
] as const;

export const EMPTY_LOCALE_COPY: SiteLocaleCopy = {
  siteName: "",
  availability: "",
  navWork: "",
  navAbout: "",
  navCredentials: "",
  navContact: "",
  startConversation: "",
  viewWork: "",
  viewAll: "",
  downloadCv: "",
  scroll: "",
  heroIndexLabel: "",
  heroLocationLabel: "",
  heroLocationValue: "",
  heroFocusLabel: "",
  heroFocusValue: "",
  heroStackLabel: "",
  heroStackValue: "",
  stat1Label: "",
  stat1Value: "",
  stat2Label: "",
  stat2Value: "",
  stat3Label: "",
  stat3Value: "",
  marqueeItems: [],
  workIndex: "",
  workKicker: "",
  workTitle: "",
  workDescription: "",
  archiveIndex: "",
  archiveKicker: "",
  archiveTitle: "",
  archiveDescription: "",
  aboutIndex: "",
  aboutCurrentlyLabel: "",
  aboutCurrentlyValue: "",
  aboutBasedInLabel: "",
  aboutBasedInValue: "",
  toolkitKicker: "",
  toolkitBuildLabel: "",
  toolkitIntelligenceLabel: "",
  toolkitCraftLabel: "",
  principlesKicker: "",
  principle1Title: "",
  principle1Body: "",
  principle2Title: "",
  principle2Body: "",
  principle3Title: "",
  principle3Body: "",
  principle4Title: "",
  principle4Body: "",
  credentialsIndex: "",
  credentialsKicker: "",
  credentialsTitle: "",
  credentialsDescription: "",
  certificationsHeading: "",
  eventsHeading: "",
  verifyCredential: "",
  noEventsText: "",
  contactIndex: "",
  contactKicker: "",
  contactTitle: "",
  contactDescription: "",
  contactEmailLabel: "",
  contactBookingLabel: "",
  contactSocialsLabel: "",
  formSubmitLabel: "",
  formPrivacyNote: "",
  formSuccessMessage: "",
  footerTagline: "",
  footerBuilt: "",
  footerStack: "",
  footerRights: "",
  footerSitemapHeading: "",
  footerLanguagesHeading: "",
  footerElsewhereHeading: "",
  footerBackToTop: "",
  metaTitle: "",
  metaDescription: "",
};

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export function sanitizeHexColor(value: string | undefined, fallback: string) {
  if (!value) return fallback;
  const trimmed = value.trim();
  return HEX_COLOR_RE.test(trimmed) ? trimmed : fallback;
}

export function getReadableInkForHex(hex: string) {
  const clean = sanitizeHexColor(hex, "#b83a18").slice(1);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.54 ? "#17150f" : "#fff8f3";
}

import type {
  ArtworkPattern,
  ArtworkTheme,
  Category,
  EventRole,
  Localized,
  ProjectTranslation,
} from "@/types";

export type AdminProject = {
  id?: string;
  slug: string;
  category: Category;
  featured: boolean;
  sortOrder: number;
  year: number;
  techStack: string[];
  thumbnailUrl?: string | null;
  videoUrl?: string | null;
  liveUrl?: string | null;
  repoUrl?: string | null;
  published: boolean;
  art: {
    theme: ArtworkTheme;
    pattern: ArtworkPattern;
    glyph: string;
  };
  translations: Localized<ProjectTranslation>;
};

export type AdminCertification = {
  id?: string;
  issuer: string;
  issueDate: string;
  credentialUrl?: string | null;
  imageUrl?: string | null;
  isSelected: boolean;
  sortOrder: number;
  translations: Localized<{ title: string }>;
};

export type AdminEvent = {
  id?: string;
  eventDate: string;
  role: EventRole;
  linkUrl?: string | null;
  location?: string;
  translations: Localized<{ title: string; description?: string }>;
};

export type AdminSettings = {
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

export type AdminMessage = {
  id: string;
  name: string;
  email: string;
  project_type: string | null;
  budget: string | null;
  message: string;
  locale: string | null;
  status: "new" | "read" | "archived";
  created_at: string;
};

export type ActionResult =
  | { ok: true; id?: string; message?: string }
  | { ok: false; error: string };

export type UploadResult =
  | { ok: true; url: string }
  | { ok: false; error: string };

export type AuthState = { error: string | null };

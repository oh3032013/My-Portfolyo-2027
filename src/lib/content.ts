import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import {
  certifications as mockCertifications,
  events as mockEvents,
} from "@/data/credentials";
import { projects as mockProjects } from "@/data/projects";
import { siteSettings as mockSiteSettings } from "@/data/site";
import type {
  ArtworkPattern,
  ArtworkTheme,
  Category,
  Certification,
  EventRole,
  Localized,
  PortfolioEvent,
  Project,
  ProjectTranslation,
  SiteSettings,
} from "@/types";

let cachedClient: SupabaseClient | null | undefined;

function getClient() {
  if (cachedClient !== undefined) return cachedClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  cachedClient =
    url && key
      ? createClient(url, key, { auth: { persistSession: false } })
      : null;

  return cachedClient;
}

export function isContentBackedBySupabase() {
  return Boolean(getClient());
}

const themes: ArtworkTheme[] = ["clay", "moss", "sky", "sun", "ink", "rose"];
const patterns: ArtworkPattern[] = [
  "orbit",
  "grid",
  "stripes",
  "blocks",
  "wave",
  "type",
];

type ProjectRow = {
  id: string;
  slug: string;
  category: Category;
  featured: boolean;
  sort_order: number | null;
  year: number;
  tech_stack: string[] | null;
  thumbnail_url: string | null;
  video_url: string | null;
  live_url: string | null;
  repo_url: string | null;
  translations: Localized<ProjectTranslation> | null;
  artwork: Record<string, unknown> | null;
};

type CertificationRow = {
  id: string;
  issuer: string;
  issue_date: string;
  credential_url: string | null;
  image_url: string | null;
  is_selected: boolean;
  sort_order: number | null;
  translations: Localized<{ title: string }> | null;
};

type EventRow = {
  id: string;
  event_date: string;
  role: EventRole;
  link_url: string | null;
  location: string | null;
  translations: Localized<{ title: string; description?: string }> | null;
};

type SettingsRow = {
  email: string;
  cv_pdf_url: string | null;
  booking_url: string | null;
  social_links: SiteSettings["socialLinks"] | null;
  hero_translations: SiteSettings["heroTranslations"] | null;
  about_translations: SiteSettings["aboutTranslations"] | null;
};

function normalizeArt(
  artwork: Record<string, unknown> | null,
  index: number,
) {
  const theme = artwork?.theme;
  const pattern = artwork?.pattern;
  const glyph = artwork?.glyph;

  return {
    theme: themes.includes(theme as ArtworkTheme)
      ? (theme as ArtworkTheme)
      : themes[index % themes.length],
    pattern: patterns.includes(pattern as ArtworkPattern)
      ? (pattern as ArtworkPattern)
      : patterns[index % patterns.length],
    glyph: typeof glyph === "string" && glyph.trim() ? glyph : "·",
  };
}

function mapProject(row: ProjectRow, index: number): Project {
  return {
    id: row.id,
    slug: row.slug,
    category: row.category,
    featured: row.featured,
    order: row.sort_order ?? index + 1,
    year: row.year,
    techStack: row.tech_stack ?? [],
    thumbnailUrl: row.thumbnail_url,
    videoUrl: row.video_url,
    liveUrl: row.live_url,
    repoUrl: row.repo_url,
    translations: row.translations ?? {},
    art: normalizeArt(row.artwork, index),
  };
}

async function fetchProjects(): Promise<Project[]> {
  const supabase = getClient();
  if (!supabase) return mockProjects;

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("year", { ascending: false });

  if (error) {
    console.error("[content] projects query failed:", error.message);
    return mockProjects;
  }

  if (!data?.length) return [];

  return (data as ProjectRow[]).map(mapProject);
}

async function fetchCertifications(): Promise<Certification[]> {
  const supabase = getClient();
  if (!supabase) return mockCertifications;

  const { data, error } = await supabase
    .from("certifications")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("issue_date", { ascending: false });

  if (error) {
    console.error("[content] certifications query failed:", error.message);
    return mockCertifications;
  }

  if (!data?.length) return [];

  return (data as CertificationRow[]).map((row) => ({
    id: row.id,
    issuer: row.issuer,
    issueDate: row.issue_date,
    credentialUrl: row.credential_url,
    imageUrl: row.image_url,
    isSelected: row.is_selected,
    translations: row.translations ?? {},
  }));
}

async function fetchEvents(): Promise<PortfolioEvent[]> {
  const supabase = getClient();
  if (!supabase) return mockEvents;

  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("event_date", { ascending: false });

  if (error) {
    console.error("[content] events query failed:", error.message);
    return mockEvents;
  }

  if (!data?.length) return [];

  return (data as EventRow[]).map((row) => ({
    id: row.id,
    eventDate: row.event_date,
    role: row.role,
    linkUrl: row.link_url,
    location: row.location ?? undefined,
    translations: row.translations ?? {},
  }));
}

async function fetchSiteSettings(): Promise<SiteSettings> {
  const supabase = getClient();
  if (!supabase) return mockSiteSettings;

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .maybeSingle();

  if (error) {
    console.error("[content] settings query failed:", error.message);
    return mockSiteSettings;
  }

  if (!data) return mockSiteSettings;

  const row = data as SettingsRow;

  return {
    email: row.email || mockSiteSettings.email,
    cvPdfUrl: row.cv_pdf_url ?? mockSiteSettings.cvPdfUrl,
    bookingUrl: row.booking_url ?? mockSiteSettings.bookingUrl,
    socialLinks: {
      ...mockSiteSettings.socialLinks,
      ...(row.social_links ?? {}),
    },
    heroTranslations: {
      ...mockSiteSettings.heroTranslations,
      ...(row.hero_translations ?? {}),
    },
    aboutTranslations: {
      ...mockSiteSettings.aboutTranslations,
      ...(row.about_translations ?? {}),
    },
  };
}

export async function getProjects(): Promise<Project[]> {
  return fetchProjects();
}

export async function getProject(slug: string): Promise<Project | undefined> {
  const projects = await getProjects();
  return projects.find((project) => project.slug === slug);
}

export async function getFeaturedProjects(limit = 4): Promise<Project[]> {
  const projects = await getProjects();
  return projects.filter((project) => project.featured).slice(0, limit);
}

export async function getNextProject(project: Project): Promise<Project> {
  const projects = await getProjects();
  const index = projects.findIndex((item) => item.id === project.id);
  return projects[(index + 1) % projects.length] ?? project;
}

export async function getCertifications(): Promise<Certification[]> {
  return fetchCertifications();
}

export async function getEvents(): Promise<PortfolioEvent[]> {
  return fetchEvents();
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return fetchSiteSettings();
}

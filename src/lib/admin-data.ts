import "server-only";

import { siteSettings as fallbackSiteSettings } from "@/data/site";
import { requireAdmin } from "@/lib/admin";
import { hydrateSiteSettings } from "@/lib/default-site-content";
import type {
  AdminCertification,
  AdminEvent,
  AdminMessage,
  AdminProject,
  AdminSettings,
} from "@/lib/admin-types";
import {
  getLocalAdminSettings,
  listLocalAdminCertifications,
  listLocalAdminEvents,
  listLocalAdminProjects,
  listLocalMessages,
} from "@/lib/local-cms-store";
import type {
  ArtworkPattern,
  ArtworkTheme,
  Category,
  EventRole,
  Localized,
  ProjectTranslation,
} from "@/types";

const themes: ArtworkTheme[] = ["clay", "moss", "sky", "sun", "ink", "rose"];
const patterns: ArtworkPattern[] = [
  "orbit",
  "grid",
  "stripes",
  "blocks",
  "wave",
  "type",
];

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

function isMissingTableError(error: { code?: string; message?: string }) {
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    Boolean(error.message?.includes("Could not find the table"))
  );
}

export async function getAdminProjects(): Promise<AdminProject[]> {
  const auth = await requireAdmin();
  if (auth.mode === "local") return listLocalAdminProjects();

  const { data, error } = await auth.supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("year", { ascending: false });

  if (error) {
    if (!isMissingTableError(error)) {
      console.error("[admin-data] projects:", error.message);
    }
    return [];
  }

  return (data ?? []).map((row, index) => ({
    id: row.id as string,
    slug: row.slug as string,
    category: row.category as Category,
    featured: Boolean(row.featured),
    sortOrder: (row.sort_order as number | null) ?? index + 1,
    year: row.year as number,
    techStack: (row.tech_stack as string[] | null) ?? [],
    thumbnailUrl: (row.thumbnail_url as string | null) ?? null,
    videoUrl: (row.video_url as string | null) ?? null,
    liveUrl: (row.live_url as string | null) ?? null,
    repoUrl: (row.repo_url as string | null) ?? null,
    published: Boolean(row.published),
    art: normalizeArt(
      (row.artwork as Record<string, unknown> | null) ?? null,
      index,
    ),
    translations:
      (row.translations as Localized<ProjectTranslation> | null) ?? {},
  }));
}

export async function getAdminCertifications(): Promise<AdminCertification[]> {
  const auth = await requireAdmin();
  if (auth.mode === "local") return listLocalAdminCertifications();

  const { data, error } = await auth.supabase
    .from("certifications")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("issue_date", { ascending: false });

  if (error) {
    if (!isMissingTableError(error)) {
      console.error("[admin-data] certifications:", error.message);
    }
    return [];
  }

  return (data ?? []).map((row, index) => ({
    id: row.id as string,
    issuer: row.issuer as string,
    issueDate: row.issue_date as string,
    credentialUrl: (row.credential_url as string | null) ?? null,
    imageUrl: (row.image_url as string | null) ?? null,
    isSelected: Boolean(row.is_selected),
    sortOrder: (row.sort_order as number | null) ?? index + 1,
    translations:
      (row.translations as Localized<{ title: string }> | null) ?? {},
  }));
}

export async function getAdminEvents(): Promise<AdminEvent[]> {
  const auth = await requireAdmin();
  if (auth.mode === "local") return listLocalAdminEvents();

  const { data, error } = await auth.supabase
    .from("events")
    .select("*")
    .order("event_date", { ascending: false });

  if (error) {
    if (!isMissingTableError(error)) {
      console.error("[admin-data] events:", error.message);
    }
    return [];
  }

  return (data ?? []).map((row) => ({
    id: row.id as string,
    eventDate: row.event_date as string,
    role: row.role as EventRole,
    linkUrl: (row.link_url as string | null) ?? null,
    location: (row.location as string | null) ?? undefined,
    translations:
      (row.translations as Localized<{
        title: string;
        description?: string;
      }> | null) ?? {},
  }));
}

export async function getAdminMessages(): Promise<AdminMessage[]> {
  const auth = await requireAdmin();
  if (auth.mode === "local") return listLocalMessages();

  const { data, error } = await auth.supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    if (!isMissingTableError(error)) {
      console.error("[admin-data] messages:", error.message);
    }
    return [];
  }

  return (data ?? []) as AdminMessage[];
}

export async function getAdminSettings(): Promise<AdminSettings> {
  const auth = await requireAdmin();
  if (auth.mode === "local") return getLocalAdminSettings();

  const { data, error } = await auth.supabase
    .from("site_settings")
    .select("*")
    .maybeSingle();

  if (error) {
    if (!isMissingTableError(error)) {
      console.error("[admin-data] settings:", error.message);
    }
    return hydrateSiteSettings(fallbackSiteSettings);
  }

  if (!data) return hydrateSiteSettings(fallbackSiteSettings);

  return hydrateSiteSettings({
    email: data.email as string | null,
    cvPdfUrl: data.cv_pdf_url as string | null,
    bookingUrl: data.booking_url as string | null,
    socialLinks: data.social_links as AdminSettings["socialLinks"] | null,
    heroTranslations:
      data.hero_translations as AdminSettings["heroTranslations"] | null,
    aboutTranslations: data.about_translations,
  });
}

export async function getAdminOverview() {
  const auth = await requireAdmin();
  if (auth.mode === "local") {
    const projects = listLocalAdminProjects();
    const certs = listLocalAdminCertifications();
    const events = listLocalAdminEvents();
    const messages = listLocalMessages();

    return {
      schemaReady: true,
      totalProjects: projects.length,
      publishedProjects: projects.filter((p) => p.published).length,
      featuredProjects: projects.filter((p) => p.featured).length,
      totalCertifications: certs.length,
      selectedCertifications: certs.filter((c) => c.isSelected).length,
      totalEvents: events.length,
      totalMessages: messages.length,
      newMessages: messages.filter((m) => m.status === "new").length,
      recentMessages: messages.slice(0, 5),
    };
  }

  const [projectsRes, certsRes, eventsRes, messagesRes] = await Promise.all([
    auth.supabase.from("projects").select("id, published, featured"),
    auth.supabase.from("certifications").select("id, is_selected"),
    auth.supabase.from("events").select("id"),
    auth.supabase
      .from("contact_messages")
      .select("id, name, email, project_type, status, created_at")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const schemaReady =
    projectsRes.error?.code !== "PGRST205" &&
    projectsRes.error?.code !== "42P01";

  const projects = projectsRes.data ?? [];
  const certs = certsRes.data ?? [];
  const events = eventsRes.data ?? [];
  const messages = (messagesRes.data ?? []) as Pick<
    AdminMessage,
    "id" | "name" | "email" | "project_type" | "status" | "created_at"
  >[];

  return {
    schemaReady,
    totalProjects: projects.length,
    publishedProjects: projects.filter((p) => p.published).length,
    featuredProjects: projects.filter((p) => p.featured).length,
    totalCertifications: certs.length,
    selectedCertifications: certs.filter((c) => c.is_selected).length,
    totalEvents: events.length,
    totalMessages: messages.length,
    newMessages: messages.filter((m) => m.status === "new").length,
    recentMessages: messages.slice(0, 5),
  };
}

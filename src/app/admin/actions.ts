"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireAdmin } from "@/lib/admin";
import type {
  ActionResult,
  AdminCertification,
  AdminEvent,
  AdminProject,
  AdminSettings,
  AuthState,
  UploadResult,
} from "@/lib/admin-types";
import { createClient } from "@/lib/supabase/server";
import { categories, locales } from "@/types";

const trimmed = z.string().trim();
const optionalUrl = trimmed
  .max(2000)
  .optional()
  .nullable()
  .transform((value) => (value ? value : null));

const projectTranslation = z.object({
  title: trimmed.max(200),
  summary: trimmed.max(1200),
  description: z.array(trimmed.max(5000)).max(20),
  role: trimmed.max(200).optional(),
  client: trimmed.max(200).optional(),
});

const projectSchema = z.object({
  id: z.string().uuid().optional(),
  slug: trimmed
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens."),
  category: z.enum(categories),
  featured: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  year: z.number().int().min(2000).max(2100),
  techStack: z.array(trimmed.max(60)).max(30),
  thumbnailUrl: optionalUrl,
  videoUrl: optionalUrl,
  liveUrl: optionalUrl,
  repoUrl: optionalUrl,
  published: z.boolean(),
  art: z.object({
    theme: z.enum(["clay", "moss", "sky", "sun", "ink", "rose"]),
    pattern: z.enum(["orbit", "grid", "stripes", "blocks", "wave", "type"]),
    glyph: trimmed.max(8),
  }),
  translations: z.record(z.enum(locales), projectTranslation),
});

const certificationSchema = z.object({
  id: z.string().uuid().optional(),
  issuer: trimmed.min(1).max(200),
  issueDate: trimmed.min(1).max(30),
  credentialUrl: optionalUrl,
  imageUrl: optionalUrl,
  isSelected: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  translations: z.record(
    z.enum(locales),
    z.object({ title: trimmed.min(1).max(300) }),
  ),
});

const eventSchema = z.object({
  id: z.string().uuid().optional(),
  eventDate: trimmed.min(1).max(30),
  role: z.enum(["attendee", "speaker", "organizer"]),
  linkUrl: optionalUrl,
  location: trimmed.max(200).optional(),
  translations: z.record(
    z.enum(locales),
    z.object({
      title: trimmed.min(1).max(300),
      description: trimmed.max(1000).optional(),
    }),
  ),
});

const heroTranslation = z.object({
  eyebrow: trimmed.max(200),
  titleTop: trimmed.max(200),
  titleMiddle: trimmed.max(200),
  titleAccent: trimmed.max(200),
  description: trimmed.max(1200),
});

const aboutTranslation = z.object({
  kicker: trimmed.max(200),
  title: trimmed.max(200),
  body: z.array(trimmed.max(5000)).max(10),
  quote: trimmed.max(1000),
});

const settingsSchema = z.object({
  email: z.email().max(200),
  cvPdfUrl: optionalUrl,
  bookingUrl: optionalUrl,
  socialLinks: z.object({
    github: optionalUrl,
    linkedin: optionalUrl,
    youtube: optionalUrl,
    whatsapp: optionalUrl,
    x: optionalUrl,
  }),
  heroTranslations: z.record(z.enum(locales), heroTranslation),
  aboutTranslations: z.record(z.enum(locales), aboutTranslation),
});

function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "Invalid input.";
}

function revalidateSite() {
  revalidatePath("/", "layout");
}

export async function signInAction(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const supabase = await createClient();
  if (!supabase) return { error: "not_configured" };

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { error: "required" };

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) return { error: "invalid_credentials" };

  const { data: admin } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (!admin) {
    await supabase.auth.signOut();
    return { error: "not_admin" };
  }

  redirect("/admin");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase?.auth.signOut();
  redirect("/admin/login");
}

export async function saveProjectAction(
  input: AdminProject,
): Promise<ActionResult> {
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: firstIssue(parsed.error) };
  }

  const supabase = await requireAdmin();
  const data = parsed.data;

  const row = {
    slug: data.slug,
    category: data.category,
    featured: data.featured,
    sort_order: data.sortOrder,
    year: data.year,
    tech_stack: data.techStack,
    thumbnail_url: data.thumbnailUrl,
    video_url: data.videoUrl,
    live_url: data.liveUrl,
    repo_url: data.repoUrl,
    published: data.published,
    artwork: data.art,
    translations: data.translations,
  };

  const query = data.id
    ? supabase.from("projects").update(row).eq("id", data.id)
    : supabase.from("projects").insert(row);

  const { data: saved, error } = await query
    .select("id")
    .single();

  if (error) {
    console.error("[admin] save project:", error.message);
    return {
      ok: false,
      error:
        error.code === "23505"
          ? "That slug is already used by another project."
          : error.message,
    };
  }

  revalidateSite();
  return { ok: true, id: saved.id };
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("projects").delete().eq("id", id);

  if (error) return { ok: false, error: error.message };

  revalidateSite();
  return { ok: true };
}

export async function saveCertificationAction(
  input: AdminCertification,
): Promise<ActionResult> {
  const parsed = certificationSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: firstIssue(parsed.error) };
  }

  const supabase = await requireAdmin();
  const data = parsed.data;

  const row = {
    issuer: data.issuer,
    issue_date: data.issueDate,
    credential_url: data.credentialUrl,
    image_url: data.imageUrl,
    is_selected: data.isSelected,
    sort_order: data.sortOrder,
    translations: data.translations,
  };

  const query = data.id
    ? supabase.from("certifications").update(row).eq("id", data.id)
    : supabase.from("certifications").insert(row);

  const { data: saved, error } = await query.select("id").single();

  if (error) return { ok: false, error: error.message };

  revalidateSite();
  return { ok: true, id: saved.id };
}

export async function deleteCertificationAction(
  id: string,
): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("certifications").delete().eq("id", id);

  if (error) return { ok: false, error: error.message };

  revalidateSite();
  return { ok: true };
}

export async function saveEventAction(
  input: AdminEvent,
): Promise<ActionResult> {
  const parsed = eventSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: firstIssue(parsed.error) };
  }

  const supabase = await requireAdmin();
  const data = parsed.data;

  const row = {
    event_date: data.eventDate,
    role: data.role,
    link_url: data.linkUrl,
    location: data.location ?? null,
    translations: data.translations,
  };

  const query = data.id
    ? supabase.from("events").update(row).eq("id", data.id)
    : supabase.from("events").insert(row);

  const { data: saved, error } = await query.select("id").single();

  if (error) return { ok: false, error: error.message };

  revalidateSite();
  return { ok: true, id: saved.id };
}

export async function deleteEventAction(id: string): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("events").delete().eq("id", id);

  if (error) return { ok: false, error: error.message };

  revalidateSite();
  return { ok: true };
}

export async function saveSettingsAction(
  input: AdminSettings,
): Promise<ActionResult> {
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: firstIssue(parsed.error) };
  }

  const supabase = await requireAdmin();
  const data = parsed.data;

  const { error } = await supabase.from("site_settings").upsert(
    {
      id: true,
      email: data.email,
      cv_pdf_url: data.cvPdfUrl,
      booking_url: data.bookingUrl,
      social_links: data.socialLinks,
      hero_translations: data.heroTranslations,
      about_translations: data.aboutTranslations,
    },
    { onConflict: "id" },
  );

  if (error) return { ok: false, error: error.message };

  revalidateSite();
  return { ok: true };
}

export async function updateMessageStatusAction(
  id: string,
  status: "new" | "read" | "archived",
): Promise<ActionResult> {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("contact_messages")
    .update({ status })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/messages");
  return { ok: true };
}

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/svg+xml",
];

export async function uploadMediaAction(
  formData: FormData,
): Promise<UploadResult> {
  const supabase = await requireAdmin();
  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "uploads").replace(
    /[^a-z0-9-]/gi,
    "",
  );
  const kind = String(formData.get("kind") ?? "image");

  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Choose a file first." };
  }

  if (file.size > 10 * 1024 * 1024) {
    return { ok: false, error: "Files must be 10 MB or smaller." };
  }

  if (kind === "image" && !allowedImageTypes.includes(file.type)) {
    return { ok: false, error: "Use a JPEG, PNG, WebP, AVIF, or SVG image." };
  }

  if (kind === "pdf" && file.type !== "application/pdf") {
    return { ok: false, error: "Upload a PDF file." };
  }

  const extension =
    file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const path = `${folder || "uploads"}/${Date.now()}-${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from("media")
    .upload(path, await file.arrayBuffer(), {
      contentType: file.type || undefined,
      upsert: false,
    });

  if (error) return { ok: false, error: error.message };

  const { data } = supabase.storage.from("media").getPublicUrl(path);

  return { ok: true, url: data.publicUrl };
}

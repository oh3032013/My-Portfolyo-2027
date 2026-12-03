"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  createClient as createSupabaseClient,
  type EmailOtpType,
} from "@supabase/supabase-js";
import { z } from "zod";

import { getAdminContext, requireAdmin } from "@/lib/admin";
import {
  hydrateSiteSettings,
  packAboutTranslationsWithCms,
} from "@/lib/default-site-content";
import type {
  ActionResult,
  AdminCertification,
  AdminEvent,
  AdminProject,
  AdminSettings,
  AuthState,
  UploadResult,
} from "@/lib/admin-types";
import {
  claimOrVerifyLocalPasscode,
  clearLocalSessionCookie,
  setLocalSessionCookie,
} from "@/lib/local-auth";
import {
  deleteLocalCertification,
  deleteLocalEvent,
  deleteLocalProject,
  saveLocalCertification,
  saveLocalEvent,
  saveLocalProject,
  saveLocalSettings,
  updateLocalMessageStatus,
} from "@/lib/local-cms-store";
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
  id: z.string().min(1).max(120).optional(),
  slug: trimmed
    .min(1)
    .max(120)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and hyphens.",
    ),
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
  id: z.string().min(1).max(120).optional(),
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
  id: z.string().min(1).max(120).optional(),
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

const hexColor = trimmed.regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex color.");

const safeExternalOrRelativeUrl = trimmed
  .min(1)
  .max(2000)
  .refine(
    (val) =>
      val.startsWith("https://") ||
      val.startsWith("http://") ||
      val.startsWith("/"),
    "Use an http(s) or relative URL.",
  );

const brandSchema = z.object({
  monogram: trimmed.min(1).max(6),
  accentLight: hexColor,
  accentDark: hexColor,
  paperLight: hexColor,
  paperDark: hexColor,
  showAvailability: z.boolean(),
  showHeroGrid: z.boolean(),
  visibility: z.object({
    marquee: z.boolean(),
    featuredWork: z.boolean(),
    archive: z.boolean(),
    about: z.boolean(),
    credentials: z.boolean(),
    contact: z.boolean(),
  }),
  customSocials: z
    .array(
      z.object({
        label: trimmed.min(1).max(40),
        url: safeExternalOrRelativeUrl,
      }),
    )
    .max(20),
});

const toolkitSchema = z.object({
  build: z.array(trimmed.min(1).max(60)).max(30),
  intelligence: z.array(trimmed.min(1).max(60)).max(30),
  craft: z.array(trimmed.min(1).max(60)).max(30),
});

const siteLocaleCopySchema = z.object({
  siteName: trimmed.max(120),
  availability: trimmed.max(200),
  navWork: trimmed.max(60),
  navAbout: trimmed.max(60),
  navCredentials: trimmed.max(60),
  navContact: trimmed.max(60),
  startConversation: trimmed.max(100),
  viewWork: trimmed.max(100),
  viewAll: trimmed.max(100),
  downloadCv: trimmed.max(100),
  scroll: trimmed.max(100),
  heroIndexLabel: trimmed.max(100),
  heroLocationLabel: trimmed.max(120),
  heroLocationValue: trimmed.max(120),
  heroFocusLabel: trimmed.max(120),
  heroFocusValue: trimmed.max(200),
  heroStackLabel: trimmed.max(120),
  heroStackValue: trimmed.max(300),
  stat1Label: trimmed.max(100),
  stat1Value: trimmed.max(40),
  stat2Label: trimmed.max(100),
  stat2Value: trimmed.max(40),
  stat3Label: trimmed.max(100),
  stat3Value: trimmed.max(40),
  marqueeItems: z.array(trimmed.max(120)).max(25),
  workIndex: trimmed.max(20),
  workKicker: trimmed.max(120),
  workTitle: trimmed.max(240),
  workDescription: trimmed.max(1000),
  archiveIndex: trimmed.max(20),
  archiveKicker: trimmed.max(120),
  archiveTitle: trimmed.max(240),
  archiveDescription: trimmed.max(1000),
  aboutIndex: trimmed.max(20),
  aboutCurrentlyLabel: trimmed.max(120),
  aboutCurrentlyValue: trimmed.max(400),
  aboutBasedInLabel: trimmed.max(120),
  aboutBasedInValue: trimmed.max(200),
  toolkitKicker: trimmed.max(120),
  toolkitBuildLabel: trimmed.max(80),
  toolkitIntelligenceLabel: trimmed.max(80),
  toolkitCraftLabel: trimmed.max(80),
  principlesKicker: trimmed.max(120),
  principle1Title: trimmed.max(200),
  principle1Body: trimmed.max(600),
  principle2Title: trimmed.max(200),
  principle2Body: trimmed.max(600),
  principle3Title: trimmed.max(200),
  principle3Body: trimmed.max(600),
  principle4Title: trimmed.max(200),
  principle4Body: trimmed.max(600),
  credentialsIndex: trimmed.max(20),
  credentialsKicker: trimmed.max(120),
  credentialsTitle: trimmed.max(240),
  credentialsDescription: trimmed.max(1000),
  certificationsHeading: trimmed.max(120),
  eventsHeading: trimmed.max(120),
  verifyCredential: trimmed.max(120),
  noEventsText: trimmed.max(240),
  contactIndex: trimmed.max(20),
  contactKicker: trimmed.max(120),
  contactTitle: trimmed.max(240),
  contactDescription: trimmed.max(1000),
  contactEmailLabel: trimmed.max(120),
  contactBookingLabel: trimmed.max(160),
  contactSocialsLabel: trimmed.max(120),
  formSubmitLabel: trimmed.max(120),
  formPrivacyNote: trimmed.max(300),
  formSuccessMessage: trimmed.max(400),
  footerTagline: trimmed.max(400),
  footerBuilt: trimmed.max(200),
  footerStack: trimmed.max(200),
  footerRights: trimmed.max(200),
  footerSitemapHeading: trimmed.max(100),
  footerLanguagesHeading: trimmed.max(100),
  footerElsewhereHeading: trimmed.max(100),
  footerBackToTop: trimmed.max(100),
  metaTitle: trimmed.max(240),
  metaDescription: trimmed.max(600),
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
  brand: brandSchema.optional(),
  toolkit: toolkitSchema.optional(),
  siteCopy: z.record(z.enum(locales), siteLocaleCopySchema.partial()).optional(),
});

function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "Invalid input.";
}

function revalidateSite() {
  revalidatePath("/", "layout");
}

const DEFAULT_OWNER_EMAIL = (
  process.env.ADMIN_EMAIL ?? "oh3032013@gmail.com"
).toLowerCase();

const globalForMfa = globalThis as typeof globalThis & {
  __yaPendingEmailApprovals?: Map<string, number>;
};

function getPendingApprovals() {
  if (!globalForMfa.__yaPendingEmailApprovals) {
    globalForMfa.__yaPendingEmailApprovals = new Map();
  }
  return globalForMfa.__yaPendingEmailApprovals;
}

function markPendingApproval(email: string) {
  const key = email.toLowerCase();
  getPendingApprovals().set(key, Date.now() + 15 * 60 * 1000);
}

function hasPendingApproval(email: string) {
  const key = email.toLowerCase();
  const expiresAt = getPendingApprovals().get(key);
  if (!expiresAt) return false;
  if (expiresAt < Date.now()) {
    getPendingApprovals().delete(key);
    return false;
  }
  return true;
}

function clearPendingApproval(email: string) {
  getPendingApprovals().delete(email.toLowerCase());
}

async function getRequestOrigin() {
  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") ?? hdrs.get("host");
  const proto = hdrs.get("x-forwarded-proto") ?? "https";
  if (host) return `${proto}://${host}`;
  return (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
}

function createImplicitAuthClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  return createSupabaseClient(url, key, {
    auth: {
      flowType: "implicit",
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

async function checkIsAdminUser(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>,
  userId: string,
  userEmail?: string,
) {
  const { data, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  const schemaMissing =
    error?.code === "PGRST205" ||
    error?.code === "42P01" ||
    Boolean(error?.message?.includes("Could not find the table"));

  return (
    Boolean(data) ||
    (schemaMissing && userEmail?.toLowerCase() === DEFAULT_OWNER_EMAIL)
  );
}

export async function signInAction(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const supabase = await createClient();
  if (!supabase) return { error: "not_configured", step: "credentials" };

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "required", step: "credentials", email };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    const msg = error?.message?.toLowerCase() ?? "";
    if (error?.code === "email_not_confirmed" || msg.includes("not confirmed")) {
      return { error: "email_not_confirmed", step: "credentials", email };
    }
    if (
      error?.code === "invalid_credentials" ||
      msg.includes("invalid login credentials")
    ) {
      return { error: "invalid_credentials", step: "credentials", email };
    }
    return {
      error: error?.message || "invalid_credentials",
      step: "credentials",
      email,
    };
  }

  const isAdmin = await checkIsAdminUser(
    supabase,
    data.user.id,
    data.user.email,
  );

  if (!isAdmin) {
    await supabase.auth.signOut();
    return { error: "not_admin", step: "credentials", email };
  }

  const verifiedEmail = data.user.email ?? email;

  const isAlreadyPending = hasPendingApproval(verifiedEmail);

  // Sign out the password-only session so dashboard access waits for email approval.
  await supabase.auth.signOut();

  const origin = await getRequestOrigin();
  const emailAuthClient = createImplicitAuthClient() ?? supabase;
  const { error: otpError } = await emailAuthClient.auth.signInWithOtp({
    email: verifiedEmail,
    options: {
      shouldCreateUser: false,
      emailRedirectTo: `${origin}/admin/auth/callback`,
    },
  });

  if (otpError) {
    const msg = otpError.message?.toLowerCase() ?? "";
    const isRateLimit =
      otpError.code === "over_email_send_rate_limit" ||
      msg.includes("rate limit");

    if (isRateLimit && isAlreadyPending) {
      return {
        error: null,
        step: "verify_email",
        email: verifiedEmail,
        message: `Supabase email rate limit reached, but your previous approval email to ${verifiedEmail} is still active. Enter the 6-digit code from your inbox below.`,
      };
    }

    return {
      error: isRateLimit
        ? "email_rate_limit"
        : otpError.message || "Could not send approval email.",
      step: "credentials",
      email: verifiedEmail,
    };
  }

  markPendingApproval(verifiedEmail);

  return {
    error: null,
    step: "verify_email",
    email: verifiedEmail,
    message: `Approval email sent to ${verifiedEmail}. Click the confirmation link in your inbox or enter the 6-digit code below.`,
  };
}

export async function verifyEmailOtpAction(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const supabase = await createClient();
  if (!supabase) return { error: "not_configured", step: "credentials" };

  const email = String(formData.get("email") ?? "").trim();
  const token = String(formData.get("token") ?? "").trim();

  if (!email || !hasPendingApproval(email)) {
    return {
      error: "Please sign in with your password first.",
      step: "credentials",
      email,
    };
  }

  if (!token) {
    return {
      error: "Enter the verification code sent to your email.",
      step: "verify_email",
      email,
    };
  }

  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: "email",
  });

  if (error || !data.user) {
    return {
      error: error?.message || "Invalid or expired verification code.",
      step: "verify_email",
      email,
    };
  }

  const isAdmin = await checkIsAdminUser(
    supabase,
    data.user.id,
    data.user.email,
  );

  if (!isAdmin) {
    await supabase.auth.signOut();
    return { error: "not_admin", step: "credentials", email };
  }

  clearPendingApproval(email);
  redirect("/admin");
}

export async function resendEmailOtpAction(
  email: string,
): Promise<AuthState> {
  const supabase = await createClient();
  if (!supabase) return { error: "not_configured", step: "credentials" };

  if (!email || !hasPendingApproval(email)) {
    return {
      error: "Session expired. Please enter your email and password again.",
      step: "credentials",
      email,
    };
  }

  const origin = await getRequestOrigin();
  const emailAuthClient = createImplicitAuthClient() ?? supabase;
  const { error } = await emailAuthClient.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: false,
      emailRedirectTo: `${origin}/admin/auth/callback`,
    },
  });

  if (error) {
    const msg = error.message?.toLowerCase() ?? "";
    const isRateLimit =
      error.code === "over_email_send_rate_limit" || msg.includes("rate limit");
    return {
      error: isRateLimit
        ? "email_rate_limit"
        : error.message || "Could not resend approval email.",
      step: "verify_email",
      email,
    };
  }

  markPendingApproval(email);
  return {
    error: null,
    step: "verify_email",
    email,
    message: `A new approval email was sent to ${email}.`,
  };
}

export async function forgotPasswordAction(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const supabase = await createClient();
  if (!supabase) return { error: "not_configured", step: "credentials" };

  const email = String(formData.get("email") ?? "").trim();
  const parsed = z.email().safeParse(email);
  if (!parsed.success) {
    return { error: "Enter a valid email address.", email };
  }

  const origin = await getRequestOrigin();
  const emailAuthClient = createImplicitAuthClient() ?? supabase;
  const { error } = await emailAuthClient.auth.resetPasswordForEmail(
    parsed.data,
    {
      redirectTo: `${origin}/admin/auth/callback?next=/admin/reset-password`,
    },
  );

  if (error) {
    return {
      error: error.message || "Could not send password reset email.",
      email: parsed.data,
    };
  }

  return {
    error: null,
    step: "forgot_sent",
    email: parsed.data,
    message: `If an account exists for ${parsed.data}, a password reset email has been sent. Click the link or enter the recovery code below.`,
  };
}

export async function verifyRecoveryOtpAction(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const supabase = await createClient();
  if (!supabase) return { error: "not_configured", step: "credentials" };

  const email = String(formData.get("email") ?? "").trim();
  const token = String(formData.get("token") ?? "").trim();

  if (!email || !token) {
    return {
      error: "Enter the recovery code sent to your email.",
      step: "forgot_sent",
      email,
    };
  }

  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: "recovery",
  });

  if (error || !data.user) {
    return {
      error: error?.message || "Invalid or expired recovery code.",
      step: "forgot_sent",
      email,
    };
  }

  const isAdmin = await checkIsAdminUser(
    supabase,
    data.user.id,
    data.user.email,
  );

  if (!isAdmin) {
    await supabase.auth.signOut();
    return { error: "not_admin", step: "credentials", email };
  }

  redirect("/admin/reset-password");
}

function getSafeAdminNext(rawNext?: string | null, type?: string | null) {
  if (
    rawNext &&
    rawNext.startsWith("/admin") &&
    !rawNext.startsWith("//") &&
    !rawNext.includes("\\")
  ) {
    return rawNext;
  }
  if (type === "recovery") return "/admin/reset-password";
  return "/admin";
}

export async function completeAuthCallbackAction(input: {
  accessToken?: string;
  refreshToken?: string;
  code?: string;
  tokenHash?: string;
  type?: string;
  next?: string;
}): Promise<{ ok: true; redirectTo: string } | { ok: false; errorCode: string }> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, errorCode: "not_configured" };

  let authUser: { id: string; email?: string } | null = null;
  let authErrorMessage = "";

  if (input.accessToken && input.refreshToken) {
    const { data, error } = await supabase.auth.setSession({
      access_token: input.accessToken,
      refresh_token: input.refreshToken,
    });
    authUser = data.user;
    authErrorMessage = error?.message ?? "";
  } else if (input.code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(
      input.code,
    );
    authUser = data.user;
    authErrorMessage = error?.message ?? "";
  } else if (input.tokenHash && input.type) {
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: input.tokenHash,
      type: input.type as EmailOtpType,
    });
    authUser = data.user;
    authErrorMessage = error?.message ?? "";
  }

  if (!authUser) {
    const lower = authErrorMessage.toLowerCase();
    return {
      ok: false,
      errorCode: lower.includes("expired") ? "otp_expired" : "auth_callback_failed",
    };
  }

  const isAdmin = await checkIsAdminUser(
    supabase,
    authUser.id,
    authUser.email,
  );

  if (!isAdmin) {
    await supabase.auth.signOut();
    return { ok: false, errorCode: "not_admin" };
  }

  if (authUser.email) {
    clearPendingApproval(authUser.email);
  }

  return {
    ok: true,
    redirectTo: getSafeAdminNext(input.next, input.type),
  };
}

export async function updatePasswordAction(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const { configured, user, isAdmin, supabase } = await getAdminContext();
  if (!configured || !supabase || !user || !isAdmin) {
    return {
      error: "Your reset link has expired. Request a new password reset email.",
    };
  }

  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  if (password !== confirm) {
    return { error: "Passwords do not match." };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return { error: error.message || "Could not update password." };
  }

  redirect("/admin");
}

export async function localSignInAction(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const supabase = await createClient();
  if (supabase) return { error: "Use your Supabase account to sign in." };

  const email =
    String(formData.get("email") ?? "").trim() || "oh3032013@gmail.com";
  const passcode = String(formData.get("passcode") ?? "");

  if (passcode.trim().length < 4) {
    return { error: "Enter a passcode of at least 4 characters." };
  }

  const ok = claimOrVerifyLocalPasscode(passcode);
  if (!ok) {
    return { error: "That passcode does not match." };
  }

  await setLocalSessionCookie(email);
  redirect("/admin");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase?.auth.signOut();
  await clearLocalSessionCookie();
  redirect("/admin/login");
}

export async function saveProjectAction(
  input: AdminProject,
): Promise<ActionResult> {
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: firstIssue(parsed.error) };
  }

  const auth = await requireAdmin();
  const data = parsed.data;

  if (auth.mode === "local") {
    const res = saveLocalProject(data);
    if (!res.ok) return res;
    revalidateSite();
    return { ok: true, id: res.id };
  }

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
    ? auth.supabase.from("projects").update(row).eq("id", data.id)
    : auth.supabase.from("projects").insert(row);

  const { data: saved, error } = await query.select("id").single();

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
  const auth = await requireAdmin();
  if (auth.mode === "local") {
    deleteLocalProject(id);
    revalidateSite();
    return { ok: true };
  }

  const { error } = await auth.supabase.from("projects").delete().eq("id", id);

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

  const auth = await requireAdmin();
  const data = parsed.data;

  if (auth.mode === "local") {
    const id = saveLocalCertification(data);
    revalidateSite();
    return { ok: true, id };
  }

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
    ? auth.supabase.from("certifications").update(row).eq("id", data.id)
    : auth.supabase.from("certifications").insert(row);

  const { data: saved, error } = await query.select("id").single();

  if (error) return { ok: false, error: error.message };

  revalidateSite();
  return { ok: true, id: saved.id };
}

export async function deleteCertificationAction(
  id: string,
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (auth.mode === "local") {
    deleteLocalCertification(id);
    revalidateSite();
    return { ok: true };
  }

  const { error } = await auth.supabase
    .from("certifications")
    .delete()
    .eq("id", id);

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

  const auth = await requireAdmin();
  const data = parsed.data;

  if (auth.mode === "local") {
    const id = saveLocalEvent(data);
    revalidateSite();
    return { ok: true, id };
  }

  const row = {
    event_date: data.eventDate,
    role: data.role,
    link_url: data.linkUrl,
    location: data.location ?? null,
    translations: data.translations,
  };

  const query = data.id
    ? auth.supabase.from("events").update(row).eq("id", data.id)
    : auth.supabase.from("events").insert(row);

  const { data: saved, error } = await query.select("id").single();

  if (error) return { ok: false, error: error.message };

  revalidateSite();
  return { ok: true, id: saved.id };
}

export async function deleteEventAction(id: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (auth.mode === "local") {
    deleteLocalEvent(id);
    revalidateSite();
    return { ok: true };
  }

  const { error } = await auth.supabase.from("events").delete().eq("id", id);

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

  const auth = await requireAdmin();
  const data = parsed.data;
  const hydrated = hydrateSiteSettings({
    email: data.email,
    cvPdfUrl: data.cvPdfUrl,
    bookingUrl: data.bookingUrl,
    socialLinks: {
      github: data.socialLinks.github ?? undefined,
      linkedin: data.socialLinks.linkedin ?? undefined,
      youtube: data.socialLinks.youtube ?? undefined,
      whatsapp: data.socialLinks.whatsapp ?? undefined,
      x: data.socialLinks.x ?? undefined,
    },
    heroTranslations: data.heroTranslations,
    aboutTranslations: data.aboutTranslations,
    brand: data.brand,
    toolkit: data.toolkit,
    siteCopy: data.siteCopy,
  });

  if (auth.mode === "local") {
    saveLocalSettings(hydrated);
    revalidateSite();
    revalidatePath("/admin", "layout");
    return { ok: true };
  }

  const packedAbout = packAboutTranslationsWithCms(hydrated);

  const { error } = await auth.supabase.from("site_settings").upsert(
    {
      id: true,
      email: hydrated.email,
      cv_pdf_url: hydrated.cvPdfUrl,
      booking_url: hydrated.bookingUrl,
      social_links: hydrated.socialLinks,
      hero_translations: hydrated.heroTranslations,
      about_translations: packedAbout,
    },
    { onConflict: "id" },
  );

  if (error) return { ok: false, error: error.message };

  revalidateSite();
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function updateMessageStatusAction(
  id: string,
  status: "new" | "read" | "archived",
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (auth.mode === "local") {
    updateLocalMessageStatus(id, status);
    revalidatePath("/admin/messages");
    return { ok: true };
  }

  const { error } = await auth.supabase
    .from("contact_messages")
    .update({ status })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/messages");
  return { ok: true };
}

const allowedImageTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/svg+xml": "svg",
};

export async function uploadMediaAction(
  formData: FormData,
): Promise<UploadResult> {
  const auth = await requireAdmin();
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

  if (kind === "image" && !(file.type in allowedImageTypes)) {
    return { ok: false, error: "Use a JPEG, PNG, WebP, AVIF, or SVG image." };
  }

  if (kind === "pdf" && file.type !== "application/pdf") {
    return { ok: false, error: "Upload a PDF file." };
  }

  const ext =
    kind === "pdf" ? "pdf" : (allowedImageTypes[file.type] ?? "bin");
  const safeFolder = folder || "uploads";
  const filename = `${Date.now()}-${randomUUID()}.${ext}`;

  if (auth.mode === "local") {
    const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
    const targetDir = path.resolve(uploadsRoot, safeFolder);
    const targetFile = path.resolve(targetDir, filename);

    if (!targetFile.startsWith(uploadsRoot + path.sep)) {
      return { ok: false, error: "Invalid upload path." };
    }

    await mkdir(targetDir, { recursive: true });
    await writeFile(targetFile, Buffer.from(await file.arrayBuffer()));
    return { ok: true, url: `/uploads/${safeFolder}/${filename}` };
  }

  const storagePath = `${safeFolder}/${filename}`;
  const { error } = await auth.supabase.storage
    .from("media")
    .upload(storagePath, await file.arrayBuffer(), {
      contentType: file.type || undefined,
      upsert: false,
    });

  if (error) return { ok: false, error: error.message };

  const { data } = auth.supabase.storage
    .from("media")
    .getPublicUrl(storagePath);

  return { ok: true, url: data.publicUrl };
}

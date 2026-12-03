import { NextResponse } from "next/server";
import { z } from "zod";

import { siteConfig } from "@/data/site";

export const runtime = "nodejs";

const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  projectType: z.string().trim().max(40).optional(),
  budget: z.string().trim().max(40).optional(),
  message: z.string().trim().min(1).max(5000),
  locale: z.string().trim().max(10).optional(),
  turnstileToken: z.string().optional(),
});

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const attempts = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter(
    (timestamp) => now - timestamp < WINDOW_MS,
  );
  recent.push(now);
  attempts.set(ip, recent);
  return recent.length > MAX_REQUESTS;
}

async function verifyTurnstile(token: string | undefined, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;

  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          secret,
          response: token,
          remoteip: ip,
        }),
      },
    );

    const result = (await response.json()) as { success?: boolean };
    return Boolean(result.success);
  } catch {
    return false;
  }
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function sendWithResend(payload: {
  name: string;
  email: string;
  projectType?: string;
  budget?: string;
  message: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  const to = process.env.CONTACT_TO_EMAIL ?? siteConfig.email;
  const from =
    process.env.RESEND_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>";

  const rows = [
    ["Name", payload.name],
    ["Email", payload.email],
    ["Project type", payload.projectType || "—"],
    ["Budget", payload.budget || "—"],
  ]
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 16px 6px 0;color:#6e695b">${label}</td><td style="padding:6px 0">${escapeHtml(
          String(value),
        )}</td></tr>`,
    )
    .join("");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: payload.email,
      subject: `New project inquiry — ${payload.name}`,
      text: `${payload.name} <${payload.email}>\nType: ${
        payload.projectType || "—"
      }\nBudget: ${payload.budget || "—"}\n\n${payload.message}`,
      html: `<div style="font-family:Georgia,serif;max-width:560px"><h2 style="margin:0 0 16px">New project inquiry</h2><table style="font-family:ui-sans-serif,system-ui;font-size:14px">${rows}</table><hr style="border:none;border-top:1px solid #d8d1c1;margin:20px 0"><p style="white-space:pre-wrap;font-size:15px;line-height:1.7">${escapeHtml(
        payload.message,
      )}</p></div>`,
    }),
  });

  return response.ok;
}

async function archiveWithSupabase(payload: {
  name: string;
  email: string;
  projectType?: string;
  budget?: string;
  message: string;
  locale?: string;
}) {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const key =
    serviceKey ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return false;

  const headers: Record<string, string> = {
    apikey: key,
    "Content-Type": "application/json",
    Prefer: "return=minimal",
  };
  if (serviceKey) {
    headers.Authorization = `Bearer ${serviceKey}`;
  }

  try {
    const response = await fetch(
      `${url.replace(/\/$/, "")}/rest/v1/contact_messages`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          project_type: payload.projectType || null,
          budget: payload.budget || null,
          message: payload.message,
          locale: payload.locale || null,
          status: "new",
        }),
      },
    );

    return response.ok;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: accept silently so bots do not learn anything.
  if (
    typeof body === "object" &&
    body !== null &&
    "website" in body &&
    typeof (body as { website?: unknown }).website === "string" &&
    (body as { website: string }).website.length > 0
  ) {
    return NextResponse.json({ ok: true });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the form fields.", issues: parsed.error.issues },
      { status: 422 },
    );
  }

  const data = parsed.data;
  const human = await verifyTurnstile(data.turnstileToken, ip);
  if (!human) {
    return NextResponse.json(
      { error: "Verification failed. Please try again." },
      { status: 400 },
    );
  }

  const [emailSent, archived] = await Promise.all([
    sendWithResend(data),
    archiveWithSupabase(data),
  ]);

  if (!emailSent && !archived) {
    return NextResponse.json(
      { error: "not_configured" },
      { status: 503 },
    );
  }

  return NextResponse.json({ ok: true });
}

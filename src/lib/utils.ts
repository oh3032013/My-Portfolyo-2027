import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(
  value: string,
  locale: string,
  style: "short" | "long" = "short",
) {
  const date = new Date(
    value.length === 10 ? `${value}T12:00:00.000Z` : value,
  );

  try {
    return new Intl.DateTimeFormat(
      locale,
      style === "short"
        ? { month: "short", year: "numeric", timeZone: "UTC" }
        : { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" },
    ).format(date);
  } catch {
    return value;
  }
}

export function absoluteUrl(path = "") {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "http://localhost:3000";
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function isExternalUrl(url?: string | null): url is string {
  return Boolean(url && /^(https?:|mailto:|tel:)/.test(url));
}

export function getYouTubeEmbedUrl(url?: string | null) {
  if (!url) return null;

  try {
    const parsed = new URL(url);
    let id: string | null = null;

    if (parsed.hostname.includes("youtube.com")) {
      id = parsed.searchParams.get("v");
      if (!id && parsed.pathname.startsWith("/embed/")) {
        id = parsed.pathname.split("/embed/")[1] ?? null;
      }
      if (!id && parsed.pathname.startsWith("/shorts/")) {
        id = parsed.pathname.split("/shorts/")[1] ?? null;
      }
    }

    if (parsed.hostname.includes("youtu.be")) {
      id = parsed.pathname.replace("/", "");
    }

    return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch {
    return null;
  }
}

export function getVimeoEmbedUrl(url?: string | null) {
  if (!url) return null;

  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes("vimeo.com")) return null;
    const id = parsed.pathname.split("/").filter(Boolean).pop();
    return id ? `https://player.vimeo.com/video/${id}` : null;
  } catch {
    return null;
  }
}

"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

type Status = "idle" | "sending" | "success" | "error" | "notConfigured";

const projectTypes = ["web", "app", "game", "ai", "video", "other"] as const;
const budgets = ["small", "medium", "large", "ongoing", "unsure"] as const;

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: "light" | "dark" | "auto";
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
        },
      ) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

function Turnstile({
  onToken,
  siteKey,
}: {
  onToken: (token: string) => void;
  siteKey: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let widgetId: string | undefined;

    function renderWidget() {
      if (!ref.current || !window.turnstile || widgetId) return;
      widgetId = window.turnstile.render(ref.current, {
        sitekey: siteKey,
        theme: "auto",
        callback: onToken,
        "expired-callback": () => onToken(""),
      });
    }

    if (window.turnstile) {
      renderWidget();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-turnstile="true"]',
    );

    if (existing) {
      existing.addEventListener("load", renderWidget);
      return () => existing.removeEventListener("load", renderWidget);
    }

    const script = document.createElement("script");
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.dataset.turnstile = "true";
    script.addEventListener("load", renderWidget);
    document.head.appendChild(script);

    return () => script.removeEventListener("load", renderWidget);
  }, [onToken, siteKey]);

  return <div ref={ref} className="mt-2" />;
}

export function ContactForm({
  submitLabel,
  privacyNote,
  successMessage,
}: {
  submitLabel?: string;
  privacyNote?: string;
  successMessage?: string;
} = {}) {
  const t = useTranslations("contact.form");
  const locale = useLocale();
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [token, setToken] = useState("");
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  function clearError(field: string) {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      projectType: String(data.get("projectType") ?? ""),
      budget: String(data.get("budget") ?? ""),
      message: String(data.get("message") ?? "").trim(),
      locale,
      website: String(data.get("website") ?? ""),
      turnstileToken: token,
    };

    const nextErrors: Record<string, string> = {};
    if (!payload.name) nextErrors.name = t("required");
    if (!payload.email) nextErrors.email = t("required");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      nextErrors.email = t("invalidEmail");
    }
    if (!payload.message) nextErrors.message = t("required");

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      window.requestAnimationFrame(() => {
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
      return;
    }

    setStatus("sending");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.status === 503) {
        setStatus("notConfigured");
        return;
      }

      if (!response.ok) throw new Error("request-failed");

      form.reset();
      setToken("");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        className="flex min-h-[22rem] flex-col items-start justify-center border border-line bg-surface p-8"
        role="status"
      >
        <span className="grid h-11 w-11 place-items-center rounded-full bg-accent text-accent-ink">
          <Check className="h-5 w-5" aria-hidden />
        </span>
        <p className="mt-5 font-display text-2xl leading-snug">
          {successMessage?.trim() || t("success")}
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="btn btn-ghost mt-7"
        >
          {t("sendAnother")}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="relative border border-line bg-surface p-6 sm:p-8"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="field-label">
            {t("name")}
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder={t("namePlaceholder")}
            onChange={() => clearError("name")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            className="field"
          />
          {errors.name ? (
            <p id="name-error" className="mt-1 text-xs text-accent">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="email" className="field-label">
            {t("email")}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            dir="ltr"
            placeholder={t("emailPlaceholder")}
            onChange={() => clearError("email")}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className="field"
          />
          {errors.email ? (
            <p id="email-error" className="mt-1 text-xs text-accent">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="projectType" className="field-label">
            {t("projectType")}
          </label>
          <select id="projectType" name="projectType" className="field">
            {projectTypes.map((type) => (
              <option key={type} value={type}>
                {t(`projectTypes.${type}`)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="budget" className="field-label">
            {t("budget")}
          </label>
          <select id="budget" name="budget" className="field">
            {budgets.map((budget) => (
              <option key={budget} value={budget}>
                {t(`budgets.${budget}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6">
        <label htmlFor="message" className="field-label">
          {t("message")}
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          placeholder={t("messagePlaceholder")}
          onChange={() => clearError("message")}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "message-error" : undefined}
          className="field resize-none"
        />
        {errors.message ? (
          <p id="message-error" className="mt-1 text-xs text-accent">
            {errors.message}
          </p>
        ) : null}
      </div>

      <div className="sr-only" aria-hidden>
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {siteKey ? (
        <Turnstile siteKey={siteKey} onToken={setToken} />
      ) : null}

      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={status === "sending"}
          className={cn("btn btn-primary w-full sm:w-auto")}
        >
          {status === "sending" ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              {t("sending")}
            </>
          ) : (
            <>
              {submitLabel?.trim() || t("submit")}
              <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
            </>
          )}
        </button>
        <p className="max-w-[16rem] font-mono text-[9px] uppercase leading-relaxed tracking-[0.08em] text-muted">
          {privacyNote?.trim() || t("privacy")}
        </p>
      </div>

      {status === "error" || status === "notConfigured" ? (
        <p
          role="alert"
          className="mt-5 border-s-2 border-accent ps-3 text-xs leading-relaxed text-ink-soft"
        >
          {status === "error" ? t("error") : t("notConfigured")}
        </p>
      ) : null}
    </form>
  );
}

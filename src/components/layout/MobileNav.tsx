"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { LocaleSwitcher } from "@/components/layout/LocaleSwitcher";
import { sectionLinks } from "@/components/layout/nav-items";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Link, usePathname } from "@/i18n/navigation";
import { siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";

type MobileNavProps = {
  open: boolean;
  onClose: () => void;
  email?: string;
  bookingUrl?: string | null;
  navLabels?: Record<(typeof sectionLinks)[number]["key"], string>;
  ctaLabel?: string;
};

export function MobileNav({
  open,
  onClose,
  email,
  bookingUrl,
  navLabels,
  ctaLabel,
}: MobileNavProps) {
  const t = useTranslations("nav");
  const tCommon = useTranslations("common");
  const pathname = usePathname();
  const onHome = pathname === "/";
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 80);

    function getFocusable() {
      const panel = panelRef.current;
      if (!panel) return [] as HTMLElement[];
      return Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const items = getFocusable();
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(focusTimer);
      previouslyFocused?.focus();
    };
  }, [open, onClose]);

  return (
    <div
      id="mobile-nav"
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={t("menu")}
      className={cn(
        "fixed inset-0 z-[100] flex flex-col bg-paper transition-[opacity,visibility] duration-300 lg:hidden",
        open
          ? "visible opacity-100"
          : "invisible pointer-events-none opacity-0",
      )}
      aria-hidden={!open}
    >
      <div className="container-page flex h-[4.5rem] shrink-0 items-center justify-between border-b border-line">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
          {t("menu")}
        </span>
        <button
          type="button"
          ref={closeRef}
          onClick={onClose}
          aria-label={t("close")}
          className="grid h-10 w-10 place-items-center border border-line text-ink transition-colors hover:border-ink"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <nav className="container-page flex-1 overflow-y-auto overscroll-contain py-8">
        <ul className="divide-y divide-line border-y border-line">
          {sectionLinks.map((item, index) => {
            const href = onHome ? item.href : `/${item.href}`;
            return (
              <li key={item.key}>
                <Link
                  href={href}
                  onClick={onClose}
                  className="group flex items-baseline justify-between gap-4 py-5"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-[10px] text-accent">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-[clamp(2rem,9vw,3rem)] leading-none tracking-[-0.02em] transition-colors group-hover:text-accent">
                      {navLabels?.[item.key] ?? t(item.key)}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="h-5 w-5 shrink-0 text-muted transition-colors group-hover:text-accent rtl:-scale-x-100"
                    aria-hidden
                  />
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 flex flex-col gap-4">
          <a
            href={`mailto:${email ?? siteConfig.email}`}
            onClick={onClose}
            className="font-mono text-xs text-muted underline-offset-4 hover:text-ink hover:underline"
          >
            {email ?? siteConfig.email}
          </a>
          <a
            href={bookingUrl ?? siteConfig.bookingUrl}
            target="_blank"
            rel="noreferrer"
            onClick={onClose}
            className="btn btn-primary w-full"
          >
            {ctaLabel ?? tCommon("startConversation")}
            <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
          </a>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </nav>
    </div>
  );
}

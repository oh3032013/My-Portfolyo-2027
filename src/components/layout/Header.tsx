"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Menu } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { LocaleSwitcher } from "@/components/layout/LocaleSwitcher";
import { MobileNav } from "@/components/layout/MobileNav";
import { sectionLinks } from "@/components/layout/nav-items";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { getSiteName } from "@/data/site";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Locale, SiteBrandSettings, SiteLocaleCopy } from "@/types";

export function Header({
  email,
  bookingUrl,
  brand,
  copy,
}: {
  email?: string;
  bookingUrl?: string | null;
  brand?: SiteBrandSettings;
  copy?: SiteLocaleCopy;
}) {
  const t = useTranslations("nav");
  const tCommon = useTranslations("common");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const onHome = pathname === "/";
  const onWork = pathname.startsWith("/work");

  const monogram = brand?.monogram?.trim() || "OH";
  const siteName = copy?.siteName?.trim() || getSiteName(locale);
  const showAvailability = brand?.showAvailability ?? true;
  const availabilityText = copy?.availability?.trim() || tCommon("available");
  const startCta = copy?.startConversation?.trim() || tCommon("startConversation");

  const navLabels: Record<(typeof sectionLinks)[number]["key"], string> = {
    work: copy?.navWork?.trim() || t("work"),
    about: copy?.navAbout?.trim() || t("about"),
    credentials: copy?.navCredentials?.trim() || t("credentials"),
    contact: copy?.navContact?.trim() || t("contact"),
  };

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300",
          scrolled
            ? "border-b border-line bg-paper/85 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <div className="container-page flex h-[4.5rem] items-center justify-between gap-5">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5"
          >
            <span className="grid h-8 w-8 place-items-center bg-ink font-mono text-[10px] font-semibold tracking-[-0.02em] text-paper transition-colors duration-300 group-hover:bg-accent group-hover:text-accent-ink">
              {monogram}
            </span>
            <span className="hidden flex-col sm:flex">
              <span className="font-display text-[1.05rem] leading-none tracking-[-0.01em]">
                {siteName}
              </span>
              {showAvailability ? (
                <span className="mt-1 font-mono text-[8px] uppercase tracking-[0.2em] text-muted">
                  {availabilityText}
                </span>
              ) : null}
            </span>
          </Link>

          <nav
            className="hidden items-center gap-1 lg:flex"
            aria-label={t("menu")}
          >
            {sectionLinks.map((item) => {
              const href = onHome ? item.href : `/${item.href}`;
              const active = item.key === "work" && onWork;
              return (
                <Link
                  key={item.key}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative px-3 py-2 text-[0.82rem] text-ink-soft transition-colors duration-200 hover:text-ink",
                    active && "text-ink",
                  )}
                >
                  {navLabels[item.key]}
                  <span
                    className={cn(
                      "absolute inset-x-3 -bottom-px h-px origin-left bg-accent transition-transform duration-300",
                      active ? "scale-x-100" : "scale-x-0",
                    )}
                    aria-hidden
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <LocaleSwitcher className="hidden sm:block" />
            <ThemeToggle className="hidden sm:grid" />
            <Link
              href={onHome ? "#contact" : "/#contact"}
              className="btn btn-primary hidden h-9 min-h-0 px-4 md:inline-flex"
            >
              {startCta}
              <ArrowUpRight
                className="h-3.5 w-3.5 rtl:-scale-x-100"
                aria-hidden
              />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t("menu")}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              className="grid h-9 w-9 place-items-center border border-line text-ink transition-colors hover:border-ink lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <MobileNav
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        email={email}
        bookingUrl={bookingUrl}
        navLabels={navLabels}
        ctaLabel={startCta}
      />
    </>
  );
}

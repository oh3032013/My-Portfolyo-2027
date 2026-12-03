"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { localeMeta, locales, type Locale } from "@/types";

export function LocaleSwitcher({
  className,
  variant = "compact",
}: {
  className?: string;
  variant?: "compact" | "full";
}) {
  const t = useTranslations("language");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      const menu = menuRef.current;
      const selected =
        menu?.querySelector<HTMLElement>('[aria-checked="true"]') ??
        menu?.querySelector<HTMLElement>('[role="menuitemradio"]');
      selected?.focus();
    }, 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  function onMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ??
        [],
    );
    const index = items.indexOf(document.activeElement as HTMLElement);

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      items[(index + direction + items.length) % items.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === "Escape") {
      event.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  function choose(next: Locale) {
    setOpen(false);
    if (next === locale) return;
    router.replace(pathname, { locale: next });
  }

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        ref={triggerRef}
        onClick={() => setOpen((value) => !value)}
        aria-label={`${localeMeta[locale].short} — ${t("switch")}`}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={open ? "locale-menu" : undefined}
        className={cn(
          "flex h-9 items-center gap-2 border border-line px-2.5 text-ink-soft transition-colors duration-200 hover:border-ink hover:text-ink",
          variant === "full" && "w-full justify-between px-3",
        )}
      >
        <Globe className="h-3.5 w-3.5" aria-hidden />
        <span className="font-mono text-[10px] uppercase tracking-[0.14em]">
          {localeMeta[locale].short}
        </span>
        <ChevronDown
          className={cn(
            "h-3 w-3 transition-transform duration-200",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>

      {open ? (
        <div
          ref={menuRef}
          id="locale-menu"
          role="menu"
          aria-label={t("label")}
          onKeyDown={onMenuKeyDown}
          className="absolute end-0 top-[calc(100%+0.5rem)] z-50 w-52 border border-line bg-surface p-1.5 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.55)]"
        >
          <p className="px-2 py-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
            {t("label")}
          </p>
          <ul className="max-h-80 overflow-y-auto">
            {locales.map((item) => {
              const active = item === locale;
              return (
                <li key={item}>
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    onClick={() => choose(item)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 px-2 py-2 text-start text-sm transition-colors duration-150",
                      active
                        ? "bg-surface-2 text-ink"
                        : "text-ink-soft hover:bg-surface-2 hover:text-ink",
                    )}
                  >
                    <span className="flex items-baseline gap-2">
                      <span>{localeMeta[item].native}</span>
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                        {localeMeta[item].short}
                      </span>
                    </span>
                    {active ? (
                      <Check className="h-3.5 w-3.5 text-accent" aria-hidden />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

const STORAGE_KEY = "ya-theme:v1";

type Theme = "light" | "dark";

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations("theme");
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const initial: Theme =
      stored === "dark" || stored === "light"
        ? stored
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";

    setTheme(initial);
    applyTheme(initial);
    setMounted(true);
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage can be unavailable in private mode */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t("toggle")}
      title={mounted ? (theme === "dark" ? t("light") : t("dark")) : t("toggle")}
      className={cn(
        "grid h-9 w-9 place-items-center border border-line text-ink-soft transition-colors duration-200 hover:border-ink hover:text-ink",
        className,
      )}
    >
      <Sun
        className={cn("h-4 w-4", mounted && theme === "dark" ? "hidden" : "block")}
        aria-hidden
      />
      <Moon
        className={cn("h-4 w-4", mounted && theme === "dark" ? "block" : "hidden")}
        aria-hidden
      />
    </button>
  );
}

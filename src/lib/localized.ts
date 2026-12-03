import type { Locale, Localized } from "@/types";

/**
 * Resolve a localized value with a graceful fallback chain:
 * requested locale → English → Arabic → first available.
 */
export function localize<T>(
  map: Localized<T> | undefined,
  locale: Locale,
  fallback: Locale = "en",
): T | undefined {
  if (!map) return undefined;

  if (map[locale] !== undefined) return map[locale];
  if (map[fallback] !== undefined) return map[fallback];
  if (map.ar !== undefined) return map.ar;

  return Object.values(map)[0];
}

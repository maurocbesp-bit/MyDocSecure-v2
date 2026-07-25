import type { Locale } from "../types";
import { pt } from "./pt";
import { es } from "./es";
import { en } from "./en";

export const dictionaries: Record<Locale, Record<string, string>> = { pt, es, en };
export const locales: Locale[] = ["pt", "es", "en"];
export const defaultLocale: Locale = "pt";

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "pt" || value === "es" || value === "en";
}

export function detectLocale(acceptLanguage: string | null | undefined): Locale {
  if (!acceptLanguage) return defaultLocale;
  const primary = acceptLanguage.split(",")[0]?.trim().toLowerCase() ?? "";
  if (primary.startsWith("es")) return "es";
  if (primary.startsWith("en")) return "en";
  if (primary.startsWith("pt")) return "pt";
  return defaultLocale;
}

export function getDictionary(locale: Locale): Record<string, string> {
  return dictionaries[locale] ?? dictionaries[defaultLocale];
}

export function translate(
  locale: Locale,
  key: string,
  vars?: Record<string, string | number>
): string {
  let text = getDictionary(locale)[key] ?? getDictionary(defaultLocale)[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}

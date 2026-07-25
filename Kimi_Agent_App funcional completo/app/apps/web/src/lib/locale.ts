import { cookies, headers } from "next/headers";
import {
  LOCALE_COOKIE,
  detectLocale,
  isLocale,
  translate,
  type Locale,
} from "@mydocsecure/shared";

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const fromCookie = store.get(LOCALE_COOKIE)?.value;
  if (isLocale(fromCookie)) return fromCookie;
  const hdrs = await headers();
  return detectLocale(hdrs.get("accept-language"));
}

export async function getT() {
  const locale = await getLocale();
  return {
    locale,
    t: (key: string, vars?: Record<string, string | number>) =>
      translate(locale, key, vars),
  };
}

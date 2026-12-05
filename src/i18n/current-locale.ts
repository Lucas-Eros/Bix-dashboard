import "server-only";
import { lang } from "next/root-params";
import { DEFAULT_LOCALE, hasLocale, type Locale } from "./locales";

/**
 * Reads the `[lang]` root parameter from any Server Component, including
 * special files such as `not-found.tsx` that don't receive `params`.
 */
export async function getCurrentLocale(): Promise<Locale> {
  const value = await lang();
  return hasLocale(value) ? value : DEFAULT_LOCALE;
}

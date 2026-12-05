import { z } from "zod";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "./locales";

/** Server-side validation of a locale; `locales.ts` stays free of zod for client components. */
const localeSchema = z.enum(LOCALES);

/** Reads a locale from untrusted input (form field, cookie), falling back to the default. */
export function parseLocale(value: unknown): Locale {
  const parsed = localeSchema.safeParse(value);
  return parsed.success ? parsed.data : DEFAULT_LOCALE;
}

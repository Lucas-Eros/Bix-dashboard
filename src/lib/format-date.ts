import type { Locale } from "@/i18n/locales";
import { APP_TIME_ZONE, startOfDay } from "./time-zone";

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(locale: Locale, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, { timeZone: APP_TIME_ZONE, ...options });
    formatterCache.set(key, formatter);
  }
  return formatter;
}

/** Date and time of an instant, e.g. `28/04/2023 13:10` / `4/28/2023, 1:10 PM`. */
export function formatDateTime(timestamp: number, locale: Locale): string {
  return getFormatter(locale, { dateStyle: "short", timeStyle: "short" }).format(timestamp);
}

/** A `yyyy-mm-dd` key, e.g. `28 de abr.` / `Apr 28`. */
export function formatDayKey(dayKey: string, locale: Locale): string {
  return getFormatter(locale, { day: "2-digit", month: "short" }).format(startOfDay(dayKey));
}

/** A `yyyy-mm-dd` key with its year, e.g. `28 de abr. de 2023` / `Apr 28, 2023`. */
export function formatDayKeyWithYear(dayKey: string, locale: Locale): string {
  return getFormatter(locale, { day: "numeric", month: "short", year: "numeric" }).format(
    startOfDay(dayKey),
  );
}

/**
 * Two day keys as one range, sharing what they have in common: `1 – 30 de nov. de 2023`.
 *
 * ICU versions disagree on the spaces around the dash (Node puts thin spaces, Chrome plain
 * ones), and the server and the browser must render the same text, so they become plain spaces.
 */
export function formatDayRange(from: string, to: string, locale: Locale): string {
  return getFormatter(locale, { day: "numeric", month: "short", year: "numeric" })
    .formatRange(startOfDay(from), startOfDay(to))
    .replace(/[  ]/g, " ");
}

/** A day key in full, for screen readers: `quinta-feira, 30 de novembro de 2023`. */
export function formatDayKeyFull(dayKey: string, locale: Locale): string {
  return getFormatter(locale, { dateStyle: "full" }).format(startOfDay(dayKey));
}

/** A `yyyy-mm` key as a calendar title: `novembro de 2023` / `November 2023`. */
export function formatMonthTitle(monthKey: string, locale: Locale): string {
  return getFormatter(locale, { month: "long", year: "numeric" }).format(
    startOfDay(`${monthKey}-15`),
  );
}

/** Weekday names from Sunday to Saturday: narrow for the column, long for its `abbr`. */
export function weekdayNames(locale: Locale): { narrow: string; long: string }[] {
  // 2023-01-01 was a Sunday.
  return Array.from({ length: 7 }, (_, index) => {
    const day = startOfDay(`2023-01-0${index + 1}`);
    return {
      narrow: getFormatter(locale, { weekday: "narrow" }).format(day),
      long: getFormatter(locale, { weekday: "long" }).format(day),
    };
  });
}

/** A `yyyy-mm` key, e.g. `abr. de 2023` / `Apr 2023`. */
export function formatMonthKey(monthKey: string, locale: Locale): string {
  return getFormatter(locale, { month: "short", year: "numeric" }).format(
    startOfDay(`${monthKey}-15`),
  );
}

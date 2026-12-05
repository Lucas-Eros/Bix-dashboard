import { hasLocale, type Locale } from "./locales";

/** Returns the locale prefix of a pathname such as `/en/dashboard`, if it has one. */
export function getPathnameLocale(pathname: string): Locale | undefined {
  const firstSegment = pathname.split("/")[1];
  return hasLocale(firstSegment) ? firstSegment : undefined;
}

/** Removes the locale prefix: `/en/dashboard` → `/dashboard`, `/en` → `/`. */
export function stripLocale(pathname: string): string {
  const locale = getPathnameLocale(pathname);
  if (!locale) return pathname || "/";
  const rest = pathname.slice(locale.length + 1);
  return rest === "" ? "/" : rest;
}

/** Prefixes a locale-free path: (`en`, `/dashboard`) → `/en/dashboard`, (`en`, `/`) → `/en`. */
export function withLocale(locale: Locale, path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? `/${locale}` : `/${locale}${normalized}`;
}

/**
 * Moves a relative URL (path plus optional query) to another locale, keeping the query.
 * `/pt-BR/dashboard?state=TX` → `/en/dashboard?state=TX`.
 */
export function swapLocale(relativeUrl: string, locale: Locale): string {
  const queryIndex = relativeUrl.indexOf("?");
  const pathname = queryIndex === -1 ? relativeUrl : relativeUrl.slice(0, queryIndex);
  const query = queryIndex === -1 ? "" : relativeUrl.slice(queryIndex);
  return `${withLocale(locale, stripLocale(pathname))}${query}`;
}

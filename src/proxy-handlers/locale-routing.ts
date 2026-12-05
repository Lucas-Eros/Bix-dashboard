import { NextResponse } from "next/server";
import { LOCALE_COOKIE } from "@/i18n/locales";
import { getPathnameLocale, withLocale } from "@/i18n/localized-path";
import { negotiateLocale } from "@/i18n/negotiate-locale";
import type { ProxyHandler } from "./proxy-chain";

/** Redirects paths without a locale prefix to the visitor's preferred locale. */
export const localeRouting: ProxyHandler = (request) => {
  const { pathname } = request.nextUrl;
  if (getPathnameLocale(pathname)) return undefined;

  const locale = negotiateLocale({
    cookieLocale: request.cookies.get(LOCALE_COOKIE)?.value,
    acceptLanguage: request.headers.get("accept-language"),
  });

  const url = request.nextUrl.clone();
  url.pathname = withLocale(locale, pathname);
  return NextResponse.redirect(url);
};

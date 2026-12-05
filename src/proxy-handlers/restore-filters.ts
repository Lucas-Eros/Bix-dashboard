import { NextResponse } from "next/server";
import { getPathnameLocale, stripLocale } from "@/i18n/localized-path";
import { findDashboardView } from "@/lib/dashboard-views";
import { FILTERS_COOKIE } from "@/services/filters/filter-cookie";
import { PAGE_QUERY_KEY, serializeFilters } from "@/services/filters/filter-query";
import { hasFilterParams, parseFilters } from "@/services/filters/search-params-codec";
import type { ProxyHandler } from "./proxy-chain";

/**
 * Opening any dashboard view without filters in the URL restores the last applied ones from
 * the cookie, before rendering (no flash). This is also what keeps the filters when moving
 * between views through the sidebar. The URL stays the source of truth afterwards.
 *
 * A URL with a page is left alone: pagination links always carry the filters that produced
 * them, so `?page=2` alone means "page 2, no filters", not "restore the saved ones".
 */
export const restoreFilters: ProxyHandler = (request) => {
  if (request.method !== "GET" && request.method !== "HEAD") return undefined;

  const { pathname, searchParams } = request.nextUrl;
  if (!getPathnameLocale(pathname) || !findDashboardView(stripLocale(pathname))) return undefined;
  if (hasFilterParams(searchParams) || searchParams.has(PAGE_QUERY_KEY)) return undefined;

  const saved = request.cookies.get(FILTERS_COOKIE)?.value;
  if (!saved) return undefined;

  const restored = serializeFilters(parseFilters(new URLSearchParams(saved)));
  if (restored.size === 0) return undefined;

  const url = request.nextUrl.clone();
  url.search = restored.toString();
  return NextResponse.redirect(url);
};

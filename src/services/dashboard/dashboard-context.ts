import "server-only";
import type { Locale } from "@/i18n/locales";
import { verifySession } from "../auth/session-dal";
import type { DashboardFilters } from "../filters/dashboard-filters";
import { parseFilters, parsePage, type SearchParamsInput } from "../filters/search-params-codec";
import { getReferenceTime, normalizeDashboardFilters } from "./dashboard-queries";

/** Everything a dashboard section needs to query its data. */
export type DashboardContext = {
  locale: Locale;
  filters: DashboardFilters;
  page: number;
  now: number;
};

/**
 * Resolves request-time inputs once: checks the session (secure check), parses and normalizes
 * filters from the URL, and fixes the reference time. Sections share the resulting promise.
 */
export async function resolveDashboardContext(
  locale: Locale,
  searchParams: Promise<SearchParamsInput>,
): Promise<DashboardContext> {
  await verifySession(locale);
  const params = await searchParams;
  const [filters, now] = await Promise.all([
    normalizeDashboardFilters(parseFilters(params)),
    getReferenceTime(),
  ]);
  return { locale, filters, page: parsePage(params), now };
}

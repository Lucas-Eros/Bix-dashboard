"use server";

import { redirect } from "next/navigation";
import type { Locale } from "@/i18n/locales";
import { withLocale } from "@/i18n/localized-path";
import { parseLocale } from "@/i18n/parse-locale";
import { DASHBOARD_VIEWS, parseDashboardView, type DashboardView } from "@/lib/dashboard-views";
import { verifySession } from "@/services/auth/session-dal";
import { getFilterStore } from "@/services/container";
import { normalizeDashboardFilters } from "@/services/dashboard/dashboard-queries";
import { serializeFilters } from "@/services/filters/filter-query";
import { parseFilters } from "@/services/filters/search-params-codec";

function viewUrl(locale: Locale, view: DashboardView, query = ""): string {
  const path = withLocale(locale, DASHBOARD_VIEWS[view]);
  return query ? `${path}?${query}` : path;
}

/**
 * Validates the submitted filters, remembers them and reloads the view the form was sent
 * from, with the filters in the URL. Applying filters always goes back to the first page.
 * Values the data doesn't know are dropped before saving, so the cookie never brings back
 * filters the views would ignore.
 */
export async function applyFilters(formData: FormData): Promise<void> {
  const locale = parseLocale(formData.get("locale"));
  await verifySession(locale);

  const filters = await normalizeDashboardFilters(parseFilters(formData));
  await getFilterStore().save(filters);

  const view = parseDashboardView(formData.get("view"));
  redirect(viewUrl(locale, view, serializeFilters(filters).toString()));
}

/** Forgets the saved filters and shows the whole dataset in the same view. */
export async function clearFilters(formData: FormData): Promise<void> {
  const locale = parseLocale(formData.get("locale"));
  await verifySession(locale);

  await getFilterStore().clear();
  redirect(viewUrl(locale, parseDashboardView(formData.get("view"))));
}

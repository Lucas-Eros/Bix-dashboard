import "server-only";
import { cacheLife, cacheTag, io } from "next/cache";
import type { DashboardFilters } from "../filters/dashboard-filters";
import { getClock, getDashboardService } from "../container";

/**
 * Next.js data cache layer. Every function here is a thin `'use cache'` wrapper over the
 * dashboard service; arguments are serializable and form the cache key. None of them reads
 * request data (cookies, headers, searchParams): callers resolve those and pass values in.
 *
 * The raw dataset is intentionally not cached here: serializing ~10 MB on every hit costs more
 * than the short in-process memo kept by the repository. Derived results are small and cache
 * well. Data comes through the HTTP utility, so this holds in demo and live mode alike.
 */
export const TRANSACTIONS_CACHE_TAG = "transactions";

const MINUTE_MS = 60_000;

/**
 * "Now" for the pending rule, rounded down to the minute so requests within the same minute
 * share cache entries. `io()` keeps it out of the prerendered static shell.
 */
export async function getReferenceTime(): Promise<number> {
  await io();
  const now = getClock().now();
  return now - (now % MINUTE_MS);
}

/** Same lifetime as the other queries: in live mode the API data can change. */
export async function getDatasetBounds() {
  "use cache";
  cacheLife("dataset");
  cacheTag(TRANSACTIONS_CACHE_TAG);
  return getDashboardService().getDatasetBounds();
}

export async function normalizeDashboardFilters(filters: DashboardFilters) {
  "use cache";
  cacheLife("dataset");
  cacheTag(TRANSACTIONS_CACHE_TAG);
  return getDashboardService().normalizeFilters(filters);
}

export async function getDashboardSummary(filters: DashboardFilters, now: number) {
  "use cache";
  cacheLife("dataset");
  cacheTag(TRANSACTIONS_CACHE_TAG);
  return getDashboardService().getSummary(filters, now);
}

export async function getChartSeries(filters: DashboardFilters, now: number) {
  "use cache";
  cacheLife("dataset");
  cacheTag(TRANSACTIONS_CACHE_TAG);
  return getDashboardService().getChartSeries(filters, now);
}

export async function getTransactionsPage(filters: DashboardFilters, page: number, now: number) {
  "use cache";
  cacheLife("dataset");
  cacheTag(TRANSACTIONS_CACHE_TAG);
  return getDashboardService().getTransactionsPage(filters, page, now);
}

export async function getRecentTransactions(filters: DashboardFilters, now: number) {
  "use cache";
  cacheLife("dataset");
  cacheTag(TRANSACTIONS_CACHE_TAG);
  return getDashboardService().getRecentTransactions(filters, now);
}

export async function getFacetOptions(filters: DashboardFilters) {
  "use cache";
  cacheLife("dataset");
  cacheTag(TRANSACTIONS_CACHE_TAG);
  return getDashboardService().getFacetOptions(filters);
}

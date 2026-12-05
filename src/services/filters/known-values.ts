import type { Transaction } from "../transactions/transaction";
import {
  byDimension,
  FILTER_FIELDS,
  type DashboardFilters,
  type FilterDimension,
} from "./dashboard-filters";

export type KnownFilterValues = Record<FilterDimension, ReadonlySet<string>>;

export function collectKnownValues(transactions: readonly Transaction[]): KnownFilterValues {
  return byDimension((dimension) => {
    const field = FILTER_FIELDS[dimension];
    return new Set(transactions.map((transaction) => transaction[field]));
  });
}

/** Drops selected values that don't exist in the dataset (e.g. a hand-edited URL). */
export function restrictToKnownValues(
  filters: DashboardFilters,
  known: KnownFilterValues,
): DashboardFilters {
  return {
    ...filters,
    ...byDimension((dimension) =>
      filters[dimension].filter((value) => known[dimension].has(value)),
    ),
  };
}

/** First and last day with data, in the app time zone. */
export type DataDayRange = { first: string; last: string };

/**
 * Drops date bounds that reach past the data: `from` before the first day or `to` after the last
 * one select the same transactions as no bound at all. Without them the URL and the cache key
 * stay canonical, and the charts size their buckets to the data instead of to a distant date.
 * Bounds wholly outside the data are kept: they honestly select nothing.
 */
export function restrictToDataRange(
  filters: DashboardFilters,
  range: DataDayRange | null,
): DashboardFilters {
  if (!range) return filters;
  const outside =
    (filters.from !== undefined && filters.from > range.last) ||
    (filters.to !== undefined && filters.to < range.first);
  if (outside) return filters;

  const restricted = { ...filters };
  if (restricted.from !== undefined && restricted.from <= range.first) delete restricted.from;
  if (restricted.to !== undefined && restricted.to >= range.last) delete restricted.to;
  return restricted;
}

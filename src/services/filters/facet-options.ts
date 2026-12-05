import type { Transaction } from "../transactions/transaction";
import {
  byDimension,
  FILTER_DIMENSIONS,
  FILTER_FIELDS,
  type DashboardFilters,
  type FilterDimension,
} from "./dashboard-filters";
import {
  DEFAULT_FILTER_CRITERIA,
  type FilterCriterion,
  type TransactionPredicate,
} from "./filter-criteria";

export type FacetOption = {
  value: string;
  /** Transactions with this value that match every *other* active filter. */
  count: number;
};

export type FacetOptions = Record<FilterDimension, FacetOption[]>;

/**
 * Dynamic filter options: each dimension lists the values still reachable under the other
 * filters (choosing an industry narrows the accounts, and so on). Selected values are always
 * listed, even with zero matches, so they can be unselected. Single pass over the data.
 */
export function buildFacetOptions(
  transactions: readonly Transaction[],
  filters: DashboardFilters,
  criteria: readonly FilterCriterion[] = DEFAULT_FILTER_CRITERIA,
): FacetOptions {
  const active = criteria
    .map((criterion) => ({ id: criterion.id, predicate: criterion.createPredicate(filters) }))
    .filter(
      (entry): entry is { id: FilterCriterion["id"]; predicate: TransactionPredicate } =>
        entry.predicate !== null,
    );

  const counts = byDimension(() => new Map<string, number>());

  for (const transaction of transactions) {
    const failed = active.filter(({ predicate }) => !predicate(transaction));
    if (failed.length > 1) continue;

    for (const dimension of FILTER_DIMENSIONS) {
      // Count when every criterion passes, or when the only failure is this dimension's own.
      if (failed.length === 1 && failed[0]?.id !== dimension) continue;
      const value = transaction[FILTER_FIELDS[dimension]];
      const dimensionCounts = counts[dimension];
      dimensionCounts.set(value, (dimensionCounts.get(value) ?? 0) + 1);
    }
  }

  return byDimension((dimension) => {
    const dimensionCounts = counts[dimension];
    for (const selected of filters[dimension]) {
      if (!dimensionCounts.has(selected)) dimensionCounts.set(selected, 0);
    }
    return [...dimensionCounts.entries()]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => a.value.localeCompare(b.value));
  });
}

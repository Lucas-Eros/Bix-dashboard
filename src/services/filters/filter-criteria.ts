import { endOfDay, startOfDay } from "@/lib/time-zone";
import type { Transaction } from "../transactions/transaction";
import {
  FILTER_DIMENSIONS,
  FILTER_FIELDS,
  type DashboardFilters,
  type FilterDimension,
} from "./dashboard-filters";

export type TransactionPredicate = (transaction: Transaction) => boolean;

export type FilterCriterionId = "period" | FilterDimension;

/**
 * One filter dimension. Returns `null` when the filters don't restrict it, so inactive
 * criteria cost nothing. New dimensions are added by registering another criterion.
 */
export interface FilterCriterion {
  readonly id: FilterCriterionId;
  createPredicate(filters: DashboardFilters): TransactionPredicate | null;
}

export const periodCriterion: FilterCriterion = {
  id: "period",
  createPredicate({ from, to }) {
    if (!from && !to) return null;
    const start = from ? startOfDay(from) : Number.NEGATIVE_INFINITY;
    const end = to ? endOfDay(to) : Number.POSITIVE_INFINITY;
    return (transaction) => transaction.occurredAt >= start && transaction.occurredAt <= end;
  },
};

/** Keeps the transactions whose field for `dimension` is one of the selected values. */
export function createListCriterion(dimension: FilterDimension): FilterCriterion {
  const field = FILTER_FIELDS[dimension];
  return {
    id: dimension,
    createPredicate(filters) {
      const selected = filters[dimension];
      if (selected.length === 0) return null;
      const allowed = new Set(selected);
      return (transaction) => allowed.has(transaction[field]);
    },
  };
}

/** The period plus one list criterion per dimension, so every dimension is always filtered. */
export const DEFAULT_FILTER_CRITERIA: readonly FilterCriterion[] = [
  periodCriterion,
  ...FILTER_DIMENSIONS.map((dimension) => createListCriterion(dimension)),
];

/** Keeps the transactions that satisfy every active criterion. */
export function applyFilters(
  transactions: readonly Transaction[],
  filters: DashboardFilters,
  criteria: readonly FilterCriterion[] = DEFAULT_FILTER_CRITERIA,
): Transaction[] {
  const predicates = criteria
    .map((criterion) => criterion.createPredicate(filters))
    .filter((predicate): predicate is TransactionPredicate => predicate !== null);

  if (predicates.length === 0) return [...transactions];
  return transactions.filter((transaction) =>
    predicates.every((predicate) => predicate(transaction)),
  );
}

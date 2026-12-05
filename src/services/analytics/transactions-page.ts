import type { TransactionsPageDTO } from "@/types/dashboard";
import { getSettlementStatus, type SettlementPolicy } from "../transactions/settlement-policy";
import type { Transaction } from "../transactions/transaction";

export const DEFAULT_PAGE_SIZE = 25;

/** How many of the newest transactions the dashboard overview lists. */
export const DEFAULT_RECENT_LIMIT = 6;

type PageInput = {
  transactions: readonly Transaction[];
  page: number;
  pageSize?: number;
  policy: SettlementPolicy;
  now: number;
};

/** Newest first; out-of-range pages are clamped to the nearest valid one. */
export function paginateTransactions({
  transactions,
  page,
  pageSize = DEFAULT_PAGE_SIZE,
  policy,
  now,
}: PageInput): TransactionsPageDTO {
  const totalItems = transactions.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(Math.max(1, Math.trunc(page)), totalPages);

  const sorted = [...transactions].sort((a, b) => b.occurredAt - a.occurredAt || a.id - b.id);
  const start = (currentPage - 1) * pageSize;

  return {
    rows: sorted.slice(start, start + pageSize).map((transaction) => ({
      id: transaction.id,
      occurredAt: transaction.occurredAt,
      account: transaction.account,
      industry: transaction.industry,
      state: transaction.state,
      type: transaction.type,
      amountCents: transaction.amountCents,
      currency: transaction.currency,
      status: getSettlementStatus(policy, transaction, now),
    })),
    page: currentPage,
    pageSize,
    totalItems,
    totalPages,
  };
}

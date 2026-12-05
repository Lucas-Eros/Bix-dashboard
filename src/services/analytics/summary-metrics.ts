import { sumCents } from "@/lib/money";
import type { SummaryMetricDTO, SummaryMetricId } from "@/types/dashboard";
import { signedAmountCents, type Transaction } from "../transactions/transaction";
import type { SettlementPartition } from "./settlement-partition";

/** One summary card. New cards are new metrics; the summary builder doesn't change. */
export interface SummaryMetric {
  readonly id: SummaryMetricId;
  compute(partition: SettlementPartition): Omit<SummaryMetricDTO, "id">;
}

function byType(transactions: readonly Transaction[], type: Transaction["type"]) {
  return transactions.filter((transaction) => transaction.type === type);
}

/** Settled deposits. */
export const incomeMetric: SummaryMetric = {
  id: "income",
  compute({ settled }) {
    const deposits = byType(settled, "deposit");
    return { amountCents: sumCents(deposits.map((t) => t.amountCents)), count: deposits.length };
  },
};

/** Settled withdrawals, as a positive amount. */
export const expensesMetric: SummaryMetric = {
  id: "expenses",
  compute({ settled }) {
    const withdrawals = byType(settled, "withdraw");
    return {
      amountCents: sumCents(withdrawals.map((t) => t.amountCents)),
      count: withdrawals.length,
    };
  },
};

/** Not settled yet: how many, and their net effect on the balance. */
export const pendingMetric: SummaryMetric = {
  id: "pending",
  compute({ pending }) {
    return { amountCents: sumCents(pending.map(signedAmountCents)), count: pending.length };
  },
};

/** Income minus expenses over settled transactions. */
export const balanceMetric: SummaryMetric = {
  id: "balance",
  compute({ settled }) {
    return { amountCents: sumCents(settled.map(signedAmountCents)), count: settled.length };
  },
};

export const DEFAULT_SUMMARY_METRICS: readonly SummaryMetric[] = [
  incomeMetric,
  expensesMetric,
  pendingMetric,
  balanceMetric,
];

export function computeSummaryMetrics(
  partition: SettlementPartition,
  metrics: readonly SummaryMetric[] = DEFAULT_SUMMARY_METRICS,
): SummaryMetricDTO[] {
  return metrics.map((metric) => ({ id: metric.id, ...metric.compute(partition) }));
}

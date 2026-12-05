import type { SettlementPolicy } from "../transactions/settlement-policy";
import type { Transaction } from "../transactions/transaction";

export type SettlementPartition = {
  settled: Transaction[];
  pending: Transaction[];
};

/** Splits transactions once, so each metric doesn't re-evaluate the policy. */
export function partitionBySettlement(
  transactions: readonly Transaction[],
  policy: SettlementPolicy,
  now: number,
): SettlementPartition {
  const settled: Transaction[] = [];
  const pending: Transaction[] = [];
  for (const transaction of transactions) {
    (policy.isPending(transaction, now) ? pending : settled).push(transaction);
  }
  return { settled, pending };
}

import type { Transaction } from "./transaction";

export type SettlementStatus = "pending" | "settled";

/**
 * Decides whether a transaction is still pending at a given instant. The dataset has no
 * status field, so the rule is a policy that can be replaced without touching callers.
 */
export interface SettlementPolicy {
  isPending(transaction: Pick<Transaction, "occurredAt">, now: number): boolean;
}

/** A transaction dated after "now" hasn't happened yet, so it is pending. */
export const futureDatedSettlementPolicy: SettlementPolicy = {
  isPending: (transaction, now) => transaction.occurredAt > now,
};

export function getSettlementStatus(
  policy: SettlementPolicy,
  transaction: Pick<Transaction, "occurredAt">,
  now: number,
): SettlementStatus {
  return policy.isPending(transaction, now) ? "pending" : "settled";
}

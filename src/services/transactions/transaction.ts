export const TRANSACTION_TYPES = ["deposit", "withdraw"] as const;

export type TransactionType = (typeof TRANSACTION_TYPES)[number];

/** A transaction as the app understands it: integer cents and pre-computed calendar keys. */
export type Transaction = {
  /** Position in the source file; stable because the file is never modified. */
  id: number;
  /** Epoch milliseconds. */
  occurredAt: number;
  /** Always positive; the sign comes from `type`. */
  amountCents: number;
  type: TransactionType;
  /** Lower-case ISO 4217 code, as in the source (`brl`). */
  currency: string;
  account: string;
  industry: string;
  state: string;
  /** `yyyy-mm-dd` in the app time zone. */
  dayKey: string;
  /** `yyyy-mm` in the app time zone. */
  monthKey: string;
};

/** Deposits add to the balance, withdrawals subtract. */
export function signedAmountCents(transaction: Pick<Transaction, "amountCents" | "type">): number {
  return transaction.type === "deposit" ? transaction.amountCents : -transaction.amountCents;
}

import { startOfDay, toDayKey, toMonthKey } from "@/lib/time-zone";
import type { Transaction } from "@/services/transactions/transaction";

let nextId = 1;

type TransactionOverrides = Partial<Omit<Transaction, "dayKey" | "monthKey" | "occurredAt">> & {
  /** `yyyy-mm-dd`; the transaction happens at noon (São Paulo) that day. */
  day?: string;
  occurredAt?: number;
};

/** Builds a valid domain transaction for tests; calendar keys always match `occurredAt`. */
export function buildTransaction({
  day,
  occurredAt,
  ...overrides
}: TransactionOverrides = {}): Transaction {
  const timestamp = occurredAt ?? startOfDay(day ?? "2023-01-15") + 12 * 60 * 60 * 1000;
  return {
    id: nextId++,
    amountCents: 1000,
    type: "deposit",
    currency: "brl",
    account: "Acme",
    industry: "Hotels",
    state: "TX",
    ...overrides,
    occurredAt: timestamp,
    dayKey: toDayKey(timestamp),
    monthKey: toMonthKey(timestamp),
  };
}

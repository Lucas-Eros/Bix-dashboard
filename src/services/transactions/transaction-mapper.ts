import { toDayKey, toMonthKey } from "@/lib/time-zone";
import type { RawTransaction } from "./raw-transaction-schema";
import type { Transaction } from "./transaction";

/** Converts a validated source record into the domain shape. `"5565"` becomes 5565 cents (55.65). */
export function mapRawTransaction(raw: RawTransaction, id: number): Transaction {
  return {
    id,
    occurredAt: raw.date,
    amountCents: Number.parseInt(raw.amount, 10),
    type: raw.transaction_type,
    currency: raw.currency.toLowerCase(),
    account: raw.account,
    industry: raw.industry,
    state: raw.state,
    dayKey: toDayKey(raw.date),
    monthKey: toMonthKey(raw.date),
  };
}

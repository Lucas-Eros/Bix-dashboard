import { z } from "zod";
import { TRANSACTION_TYPES } from "./transaction";

/** Shape of one record in `data/transactions.json`, exactly as delivered. */
export const rawTransactionSchema = z.object({
  date: z.number().int().nonnegative(),
  amount: z.string().regex(/^\d+$/, "amount must be a string of digits (cents)"),
  transaction_type: z.enum(TRANSACTION_TYPES),
  currency: z.string().min(1),
  account: z.string().min(1),
  industry: z.string().min(1),
  state: z.string().min(1),
});

export const rawTransactionListSchema = z.array(rawTransactionSchema);

export type RawTransaction = z.infer<typeof rawTransactionSchema>;

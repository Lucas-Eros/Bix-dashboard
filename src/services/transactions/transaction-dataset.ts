import { rawTransactionListSchema } from "./raw-transaction-schema";
import type { Transaction } from "./transaction";
import { mapRawTransaction } from "./transaction-mapper";

export class DatasetLoadError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "DatasetLoadError";
  }
}

/**
 * Validates a raw payload in the `transactions.json` format, wherever it came from (file or
 * API), and maps every record to the domain. Ids are the record positions.
 */
export function parseTransactionDataset(payload: unknown, source: string): readonly Transaction[] {
  const parsed = rawTransactionListSchema.safeParse(payload);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new DatasetLoadError(
      `Invalid transactions dataset from ${source}: ${firstIssue?.path.join(".")} ${firstIssue?.message}`,
    );
  }
  return Object.freeze(parsed.data.map(mapRawTransaction));
}

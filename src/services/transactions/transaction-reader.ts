import type { Transaction } from "./transaction";

/** Read-only access to every transaction. Filtering and aggregation live elsewhere. */
export interface TransactionReader {
  findAll(): Promise<readonly Transaction[]>;
}

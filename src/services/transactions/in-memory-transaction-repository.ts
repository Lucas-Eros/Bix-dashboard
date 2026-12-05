import type { Transaction } from "./transaction";
import type { TransactionReader } from "./transaction-reader";

/** Test double and fixture source: serves a fixed list. */
export function createInMemoryTransactionRepository(
  transactions: readonly Transaction[],
): TransactionReader {
  return {
    async findAll() {
      return transactions;
    },
  };
}

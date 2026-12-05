import { API_PATHS, type HttpClient } from "@/lib/http-client";
import { createCachedLoader } from "./cached-loader";
import type { Clock } from "./clock";
import { DatasetLoadError, parseTransactionDataset } from "./transaction-dataset";
import type { TransactionReader } from "./transaction-reader";

/** Matches the `stale` window of the `dataset` cache profile in `next.config.ts`. */
export const DEFAULT_TRANSACTIONS_TTL_MS = 5 * 60 * 1000;

type ApiTransactionRepositoryOptions = {
  /** Demo or live: the repository doesn't know or care. */
  client: HttpClient;
  /** How long a loaded list is reused before asking again. */
  ttlMs?: number;
  clock?: Clock;
};

/**
 * Reads every transaction from the data API through the HTTP utility, then validates and
 * maps the records (format of `transactions.json`). The list is reused for a short while,
 * since every dashboard query reads all of it.
 */
export function createApiTransactionRepository({
  client,
  ttlMs = DEFAULT_TRANSACTIONS_TTL_MS,
  clock,
}: ApiTransactionRepositoryOptions): TransactionReader {
  async function load() {
    let payload: unknown;
    try {
      payload = await client.getJson(API_PATHS.transactions);
    } catch (error) {
      throw new DatasetLoadError("Could not load transactions", { cause: error });
    }
    return parseTransactionDataset(payload, API_PATHS.transactions);
  }

  return { findAll: createCachedLoader(load, { ttlMs, clock }) };
}

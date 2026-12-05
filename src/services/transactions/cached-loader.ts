import { systemClock, type Clock } from "./clock";

type CachedLoaderOptions = {
  /** How long a successful result is reused. Defaults to forever. */
  ttlMs?: number;
  clock?: Clock;
};

/**
 * Wraps a loader so concurrent callers share one in-flight load and later callers reuse the
 * result for `ttlMs`. A failed load is forgotten, so the next call tries again.
 */
export function createCachedLoader<T>(
  load: () => Promise<T>,
  { ttlMs = Number.POSITIVE_INFINITY, clock = systemClock }: CachedLoaderOptions = {},
): () => Promise<T> {
  let entry: { promise: Promise<T>; startedAt: number } | undefined;

  return () => {
    const now = clock.now();
    if (entry && now - entry.startedAt < ttlMs) return entry.promise;

    const promise = load().catch((error: unknown) => {
      if (entry?.promise === promise) entry = undefined;
      throw error;
    });
    entry = { promise, startedAt: now };
    return promise;
  };
}

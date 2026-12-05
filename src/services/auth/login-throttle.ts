import type { Clock } from "@/services/transactions/clock";

/**
 * Limits sign-in attempts per client. Better Auth applies its own limiter only to requests that
 * reach its HTTP router (`/api/auth/sign-in/email`); the login form calls the library through a
 * Server Action, so this port guards that path with the same budget.
 */
export interface LoginThrottle {
  /** Counts an attempt by `client`; false when that client has used up the current window. */
  tryAcquire(client: string): boolean;
}

type MemoryLoginThrottleOptions = {
  maxAttempts: number;
  windowMs: number;
  clock: Clock;
  /** Above this many tracked clients, expired windows are dropped before a new one is added. */
  maxTrackedClients?: number;
};

type Window = { count: number; resetAt: number };

/** Fixed window per client, kept in memory: per instance, like Better Auth's default storage. */
export function createMemoryLoginThrottle({
  maxAttempts,
  windowMs,
  clock,
  maxTrackedClients = 10_000,
}: MemoryLoginThrottleOptions): LoginThrottle {
  const windows = new Map<string, Window>();

  function dropExpired(now: number) {
    for (const [client, window] of windows) {
      if (window.resetAt <= now) windows.delete(client);
    }
  }

  return {
    tryAcquire(client) {
      const now = clock.now();
      const current = windows.get(client);

      if (!current || current.resetAt <= now) {
        if (!current && windows.size >= maxTrackedClients) dropExpired(now);
        windows.set(client, { count: 1, resetAt: now + windowMs });
        return true;
      }

      if (current.count >= maxAttempts) return false;
      current.count += 1;
      return true;
    },
  };
}

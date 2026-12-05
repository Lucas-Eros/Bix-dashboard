import "server-only";
import { getHttpClient } from "@/lib/http-client";
import type { Authenticator } from "./auth/authenticator";
import { getAuth, getReadyAuth } from "./auth/better-auth-config";
import { createBetterAuthGateway } from "./auth/better-auth-gateway";
import { createMemoryLoginThrottle, type LoginThrottle } from "./auth/login-throttle";
import type { SessionReader } from "./auth/session-reader";
import { createDashboardService, type DashboardService } from "./dashboard/dashboard-service";
import { createCookieFilterStore, type FilterStore } from "./filters/filter-store";
import { systemClock, type Clock } from "./transactions/clock";
import { createApiTransactionRepository } from "./transactions/api-transaction-repository";
import { futureDatedSettlementPolicy } from "./transactions/settlement-policy";

/**
 * Composition root: the only place that knows which concrete implementation backs each port.
 * Everything else depends on the interfaces.
 */

let authGateway: (Authenticator & SessionReader) | undefined;
let loginThrottle: LoginThrottle | undefined;
let filterStore: FilterStore | undefined;
let dashboardService: DashboardService | undefined;

function getAuthGateway(): Authenticator & SessionReader {
  authGateway ??= createBetterAuthGateway({ getAuth, getReadyAuth });
  return authGateway;
}

export function getAuthenticator(): Authenticator {
  return getAuthGateway();
}

export function getSessionReader(): SessionReader {
  return getAuthGateway();
}

/** Same budget as Better Auth gives its own `/sign-in` route: 3 attempts per 10 seconds. */
export function getLoginThrottle(): LoginThrottle {
  loginThrottle ??= createMemoryLoginThrottle({
    maxAttempts: 3,
    windowMs: 10_000,
    clock: systemClock,
  });
  return loginThrottle;
}

export function getFilterStore(): FilterStore {
  filterStore ??= createCookieFilterStore();
  return filterStore;
}

export function getDashboardService(): DashboardService {
  dashboardService ??= createDashboardService({
    // Demo (local JSON) or live (real API) is decided by the HTTP utility from the environment.
    reader: createApiTransactionRepository({ client: getHttpClient() }),
    settlementPolicy: futureDatedSettlementPolicy,
  });
  return dashboardService;
}

export function getClock(): Clock {
  return systemClock;
}

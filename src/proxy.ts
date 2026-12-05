import { createAuthGuard } from "@/proxy-handlers/auth-guard";
import { localeRouting } from "@/proxy-handlers/locale-routing";
import { createProxyChain } from "@/proxy-handlers/proxy-chain";
import { restoreFilters } from "@/proxy-handlers/restore-filters";
import { createSessionCheck } from "@/services/auth/session-check";
import { getSessionReader } from "@/services/container";

/**
 * Request routing before rendering. Each concern lives in its own handler and runs in order.
 * The session is checked with the same reader the pages use (see `services/auth/session-check.ts`),
 * and checked again close to the data (see `services/auth/session-dal.ts`).
 */
export const proxy = createProxyChain([
  localeRouting,
  createAuthGuard(createSessionCheck(getSessionReader())),
  restoreFilters,
]);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};

import "server-only";
import { cookies } from "next/headers";
import { shouldUseSecureCookies } from "@/services/auth/session-cookie";
import type { DashboardFilters } from "./dashboard-filters";
import { FILTERS_COOKIE, FILTERS_COOKIE_MAX_AGE_SECONDS } from "./filter-cookie";
import { serializeFilters } from "./filter-query";
import { parseFilters } from "./search-params-codec";

/** Remembers the last applied filters between visits, without a database. */
export interface FilterStore {
  load(): Promise<DashboardFilters | null>;
  save(filters: DashboardFilters): Promise<void>;
  clear(): Promise<void>;
}

/** Stores filters in an httpOnly cookie. Must be used from Server Actions or Route Handlers. */
export function createCookieFilterStore(): FilterStore {
  return {
    async load() {
      const value = (await cookies()).get(FILTERS_COOKIE)?.value;
      return value ? parseFilters(new URLSearchParams(value)) : null;
    },

    async save(filters) {
      const query = serializeFilters(filters).toString();
      const cookieStore = await cookies();
      if (!query) {
        cookieStore.delete(FILTERS_COOKIE);
        return;
      }
      cookieStore.set(FILTERS_COOKIE, query, {
        path: "/",
        maxAge: FILTERS_COOKIE_MAX_AGE_SECONDS,
        httpOnly: true,
        sameSite: "lax",
        secure: shouldUseSecureCookies(),
      });
    },

    async clear() {
      (await cookies()).delete(FILTERS_COOKIE);
    },
  };
}

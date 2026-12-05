import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Locale } from "@/i18n/locales";
import { withLocale } from "@/i18n/localized-path";
import { getSessionReader } from "../container";
import type { SessionUser } from "./session-reader";

/**
 * Data Access Layer for the session. Memoized per render with `React.cache`, so several
 * components can ask for the user without re-reading cookies.
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  return getSessionReader().getSessionUser();
});

/**
 * Secure check for protected pages and Server Actions, next to the data they read. The proxy
 * validates the session too, but only to redirect early; Server Actions can be called without
 * going through a page, so each one checks here as well.
 */
export async function verifySession(locale: Locale): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(withLocale(locale, "/login"));
  return user;
}

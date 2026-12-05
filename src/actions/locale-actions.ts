"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LOCALE_COOKIE } from "@/i18n/locales";
import { parseLocale } from "@/i18n/parse-locale";
import { swapLocale } from "@/i18n/localized-path";
import { toSafeRelativePath } from "@/lib/safe-redirect";
import { shouldUseSecureCookies } from "@/services/auth/session-cookie";

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

/**
 * Saves the chosen language and reloads the same page (path and query) in it.
 * Public on purpose: changing language does not require a session.
 */
export async function changeLocale(formData: FormData): Promise<void> {
  const locale = parseLocale(formData.get("locale"));
  const currentUrl = toSafeRelativePath(formData.get("redirectTo"), "/");

  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: ONE_YEAR_IN_SECONDS,
    sameSite: "lax",
    httpOnly: true,
    secure: shouldUseSecureCookies(),
  });

  redirect(swapLocale(currentUrl, locale));
}

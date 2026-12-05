"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { withLocale } from "@/i18n/localized-path";
import { parseLocale } from "@/i18n/parse-locale";
import { clientAddress } from "@/lib/client-address";
import { loginSchema } from "@/services/auth/login-schema";
import { getAuthenticator, getLoginThrottle } from "@/services/container";
import type { LoginFormState } from "@/types/form-state";

/**
 * Validates the form, starts a session and sends the user to the dashboard. Attempts are
 * throttled per client before the password is checked, since each check costs a slow hash.
 */
export async function login(
  _previous: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const locale = parseLocale(formData.get("locale"));
  const rawEmail = formData.get("email");
  const email = typeof rawEmail === "string" ? rawEmail : "";

  const parsed = loginSchema.safeParse({ email: rawEmail, password: formData.get("password") });
  if (!parsed.success) return { error: "invalid_input", email };

  if (!getLoginThrottle().tryAcquire(clientAddress(await headers()))) {
    return { error: "too_many_attempts", email: parsed.data.email };
  }

  const result = await getAuthenticator().signIn(parsed.data);
  if (!result.ok) return { error: result.reason, email: parsed.data.email };

  redirect(withLocale(locale, "/dashboard"));
}

/** Ends the session and returns to the login page. */
export async function logout(formData: FormData): Promise<void> {
  const locale = parseLocale(formData.get("locale"));
  await getAuthenticator().signOut();
  redirect(withLocale(locale, "/login"));
}

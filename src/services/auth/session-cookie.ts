/**
 * Better Auth prefixes cookies with `__Secure-` when served over HTTPS. The auth config and the
 * app's own cookies (filters, language) use this rule so they keep working under `npm start` on plain `http://localhost`.
 */
export function shouldUseSecureCookies(
  baseURL: string | undefined = process.env.BETTER_AUTH_URL,
  nodeEnv: string | undefined = process.env.NODE_ENV,
): boolean {
  return baseURL ? baseURL.startsWith("https://") : nodeEnv === "production";
}

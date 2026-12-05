/** Session lifetime; the encrypted cookie cache lives exactly as long. */
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

/** The cookie cache is encrypted (JWE), so session data is opaque to the browser. */
export const SESSION_COOKIE_CACHE_STRATEGY = "jwe" as const;

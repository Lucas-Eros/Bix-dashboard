const PLACEHOLDER_ORIGIN = "http://placeholder.local";

/**
 * Accepts only same-site relative paths (e.g. `/en/dashboard?state=TX`) to prevent open
 * redirects. Anything else, including `//host`, absolute URLs and `javascript:`, yields `fallback`.
 */
export function toSafeRelativePath(value: unknown, fallback: string): string {
  if (typeof value !== "string" || value.length === 0) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(value)) return fallback;

  try {
    const url = new URL(value, PLACEHOLDER_ORIGIN);
    if (url.origin !== PLACEHOLDER_ORIGIN) return fallback;
    return `${url.pathname}${url.search}`;
  } catch {
    return fallback;
  }
}

/**
 * Best-effort address of the client behind the request, for rate limiting. Hosts like Vercel
 * put the client first in `x-forwarded-for`. Without the header every request shares one key,
 * which errs on the side of limiting.
 */
export function clientAddress(headers: Pick<Headers, "get">): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "unknown";
}

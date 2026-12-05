import type { SessionReader } from "./session-reader";

/**
 * Session check for the proxy. It asks the same `SessionReader` as the Data Access Layer, so
 * both always agree on whether a session is valid. If they disagreed (say, the proxy accepted
 * a tampered token the DAL rejects), the dashboard would send the user to login and the proxy
 * would send them straight back: a redirect loop.
 *
 * With Better Auth's cookie cache this reads cookies only; no storage lookup for valid sessions.
 * Any failure counts as "no session", so the user is asked to sign in again.
 */
export function createSessionCheck(reader: SessionReader) {
  return async (request: Request): Promise<boolean> => {
    try {
      return (await reader.getSessionUser(request.headers)) !== null;
    } catch (error) {
      console.error("[auth] session check failed", error);
      return false;
    }
  };
}

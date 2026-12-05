/** The minimum the app needs to know about the signed-in user (a DTO, never the raw session). */
export type SessionUser = {
  id: string;
  name: string;
  email: string;
};

/** Reads a session: the current request's by default, or the one in the given headers. */
export interface SessionReader {
  getSessionUser(requestHeaders?: Headers): Promise<SessionUser | null>;
}

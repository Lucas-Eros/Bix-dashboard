import "server-only";
import { isAPIError } from "better-auth/api";
import { headers } from "next/headers";
import type { Auth } from "./better-auth-config";
import type { Authenticator, SignInResult } from "./authenticator";
import type { SessionReader, SessionUser } from "./session-reader";

type BetterAuthGatewayDeps = {
  getAuth: () => Auth;
  getReadyAuth: () => Promise<Auth>;
};

/**
 * Adapter between the app's auth ports and Better Auth. It is the only module that talks
 * to the library; swapping providers means writing another gateway.
 */
export function createBetterAuthGateway({
  getAuth,
  getReadyAuth,
}: BetterAuthGatewayDeps): Authenticator & SessionReader {
  return {
    async signIn({ email, password }): Promise<SignInResult> {
      try {
        const auth = await getReadyAuth();
        // `nextCookies()` writes the session cookies from inside the Server Action.
        await auth.api.signInEmail({ body: { email, password, rememberMe: true } });
        return { ok: true };
      } catch (error) {
        if (isAPIError(error) && error.statusCode === 401) {
          return { ok: false, reason: "invalid_credentials" };
        }
        console.error("[auth] sign-in failed", error);
        return { ok: false, reason: "unexpected" };
      }
    },

    async signOut(): Promise<void> {
      await getAuth().api.signOut({ headers: await headers() });
    },

    /**
     * Better Auth's own check: the signed session token, the encrypted cookie cache matching
     * that token, and expiry. Pages, actions and the proxy all go through here.
     */
    async getSessionUser(requestHeaders): Promise<SessionUser | null> {
      const session = await getAuth().api.getSession({
        headers: requestHeaders ?? (await headers()),
      });
      if (!session) return null;
      const { id, name, email } = session.user;
      return { id, name, email };
    },
  };
}

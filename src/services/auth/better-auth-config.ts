import "server-only";
import { betterAuth } from "better-auth";
import { memoryAdapter, type MemoryDB } from "better-auth/adapters/memory";
import { nextCookies } from "better-auth/next-js";
import { getServerEnv, type ServerEnv } from "@/lib/env";
import { shouldUseSecureCookies } from "./session-cookie";
import { SESSION_COOKIE_CACHE_STRATEGY, SESSION_MAX_AGE_SECONDS } from "./session-cookie-config";
import { seedDemoUser } from "./seed-demo-user";

/**
 * There is no database: users live in process memory and are re-seeded on every cold start.
 * Sessions are validated from the encrypted cookie cache (JWE, signed with the secret), which
 * lasts as long as the session itself, so they survive restarts and serverless instance changes.
 */
function createAuth(env: ServerEnv) {
  const memoryDb: MemoryDB = { user: [], session: [], account: [], verification: [] };

  return betterAuth({
    appName: "Bix Dashboard",
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    database: memoryAdapter(memoryDb),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
    },
    session: {
      expiresIn: SESSION_MAX_AGE_SECONDS,
      cookieCache: {
        enabled: true,
        strategy: SESSION_COOKIE_CACHE_STRATEGY,
        maxAge: SESSION_MAX_AGE_SECONDS,
      },
    },
    advanced: {
      useSecureCookies: shouldUseSecureCookies(env.BETTER_AUTH_URL),
    },
    plugins: [nextCookies()],
  });
}

export type Auth = ReturnType<typeof createAuth>;

let authInstance: Auth | undefined;
let readyAuth: Promise<Auth> | undefined;

/** The Better Auth instance, created on first use so env vars are only required at runtime. */
export function getAuth(): Auth {
  authInstance ??= createAuth(getServerEnv());
  return authInstance;
}

/** The Better Auth instance with the demo user seeded (once per process). */
export function getReadyAuth(): Promise<Auth> {
  readyAuth ??= (async () => {
    const auth = getAuth();
    const env = getServerEnv();
    await seedDemoUser(await auth.$context, {
      name: "Demo",
      email: env.DEMO_USER_EMAIL,
      password: env.DEMO_USER_PASSWORD,
    });
    return auth;
  })().catch((error: unknown) => {
    readyAuth = undefined;
    throw error;
  });
  return readyAuth;
}

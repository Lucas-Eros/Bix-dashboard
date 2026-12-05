import "server-only";
import type { AuthContext } from "better-auth";

type DemoUser = {
  name: string;
  email: string;
  password: string;
};

/** Only the parts of the Better Auth context that seeding needs. */
export type SeedContext = {
  internalAdapter: Pick<
    AuthContext["internalAdapter"],
    "findUserByEmail" | "createUser" | "linkAccount"
  >;
  password: Pick<AuthContext["password"], "hash">;
};

/**
 * Creates the demo user and its credential account if they don't exist yet.
 * Idempotent, so every serverless instance can run it on cold start.
 */
export async function seedDemoUser(context: SeedContext, demoUser: DemoUser): Promise<void> {
  const email = demoUser.email.toLowerCase();
  const existing = await context.internalAdapter.findUserByEmail(email);
  if (existing) return;

  const user = await context.internalAdapter.createUser(
    { name: demoUser.name, email, emailVerified: true },
    { method: "admin" },
  );

  await context.internalAdapter.linkAccount({
    userId: user.id,
    providerId: "credential",
    accountId: user.id,
    password: await context.password.hash(demoUser.password),
  });
}

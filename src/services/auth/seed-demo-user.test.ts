import { seedDemoUser, type SeedContext } from "./seed-demo-user";

function createFakeContext(existingEmails: string[] = []) {
  const users: { id: string; email: string }[] = existingEmails.map((email, index) => ({
    id: `existing-${index}`,
    email,
  }));
  const accounts: Record<string, unknown>[] = [];

  const context = {
    internalAdapter: {
      findUserByEmail: jest.fn(async (email: string) => {
        const user = users.find((candidate) => candidate.email === email);
        return user ? { user, accounts: [] } : null;
      }),
      createUser: jest.fn(async (input: { email: string }) => {
        const user = { id: `user-${users.length}`, email: input.email };
        users.push(user);
        return user;
      }),
      linkAccount: jest.fn(async (account: Record<string, unknown>) => {
        accounts.push(account);
        return account;
      }),
    },
    password: { hash: jest.fn(async (password: string) => `hashed:${password}`) },
  };

  return { context: context as unknown as SeedContext, users, accounts };
}

const demoUser = { name: "Demo", email: "Demo@Bix.dev", password: "demo12345" };

describe("seedDemoUser", () => {
  it("creates the user and a credential account with a hashed password", async () => {
    const { context, users, accounts } = createFakeContext();

    await seedDemoUser(context, demoUser);

    expect(users).toEqual([{ id: "user-0", email: "demo@bix.dev" }]);
    expect(accounts).toEqual([
      expect.objectContaining({
        userId: "user-0",
        providerId: "credential",
        accountId: "user-0",
        password: "hashed:demo12345",
      }),
    ]);
  });

  it("is idempotent", async () => {
    const { context, users, accounts } = createFakeContext(["demo@bix.dev"]);

    await seedDemoUser(context, demoUser);

    expect(users).toHaveLength(1);
    expect(accounts).toHaveLength(0);
  });
});

import { loginSchema } from "./login-schema";

describe("loginSchema", () => {
  it("normalizes the email", () => {
    const result = loginSchema.parse({ email: "  Demo@Bix.DEV ", password: "demo12345" });
    expect(result.email).toBe("demo@bix.dev");
  });

  it.each([
    { email: "not-an-email", password: "demo12345" },
    { email: "demo@bix.dev", password: "short" },
    { email: "demo@bix.dev", password: "x".repeat(129) },
    { email: "demo@bix.dev", password: "demo 12345" },
    { email: "demo@bix.dev", password: "demo12345 " },
    { email: null, password: null },
  ])("rejects %j", (input) => {
    expect(loginSchema.safeParse(input).success).toBe(false);
  });
});

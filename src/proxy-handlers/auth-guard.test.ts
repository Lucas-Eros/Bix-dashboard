import { NextRequest } from "next/server";
import { createAuthGuard } from "./auth-guard";

function request(path: string, method = "GET") {
  return new NextRequest(new URL(path, "http://localhost:3000"), { method });
}

describe("authGuard", () => {
  const guest = createAuthGuard(async () => false);
  const member = createAuthGuard(async () => true);

  it("sends guests from the dashboard to the localized login", async () => {
    const response = await guest(request("/en/dashboard"));
    expect(response?.headers.get("location")).toBe("http://localhost:3000/en/login");
  });

  it("protects nested dashboard paths", async () => {
    const response = await guest(request("/pt-BR/dashboard/anything"));
    expect(response?.headers.get("location")).toBe("http://localhost:3000/pt-BR/login");
  });

  it("sends signed-in users from login to the dashboard", async () => {
    const response = await member(request("/en/login"));
    expect(response?.headers.get("location")).toBe("http://localhost:3000/en/dashboard");
  });

  it("opens the login as the entry page", async () => {
    const response = await guest(request("/pt-BR"));
    expect(response?.headers.get("location")).toBe("http://localhost:3000/pt-BR/login");
  });

  it("skips the login on the entry page when the session is valid", async () => {
    const response = await member(request("/en"));
    expect(response?.headers.get("location")).toBe("http://localhost:3000/en/dashboard");
  });

  it("sends invalid sessions back to login without bouncing them out of it", async () => {
    // The check rejects the token everywhere, so login renders instead of looping.
    const invalidToken = createAuthGuard(async () => false);
    const fromDashboard = await invalidToken(request("/en/dashboard/transactions"));
    expect(fromDashboard?.headers.get("location")).toBe("http://localhost:3000/en/login");
    expect(await invalidToken(request("/en/login"))).toBeUndefined();
  });

  it("lets allowed navigations through", async () => {
    expect(await member(request("/en/dashboard"))).toBeUndefined();
    expect(await guest(request("/en/login"))).toBeUndefined();
  });

  it("never redirects Server Action posts", async () => {
    expect(await guest(request("/en/dashboard", "POST"))).toBeUndefined();
    expect(await member(request("/en/login", "POST"))).toBeUndefined();
  });

  it("only checks the session on guarded paths", async () => {
    const hasSession = jest.fn(async () => false);
    await createAuthGuard(hasSession)(request("/en/some-other-page"));
    expect(hasSession).not.toHaveBeenCalled();
  });
});

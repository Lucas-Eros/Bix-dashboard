import type { Authenticator } from "@/services/auth/authenticator";
import type { LoginThrottle } from "@/services/auth/login-throttle";
import { login, logout } from "./auth-actions";

const mockAuthenticator: jest.Mocked<Authenticator> = {
  signIn: jest.fn(),
  signOut: jest.fn(),
};

const mockThrottle: jest.Mocked<LoginThrottle> = { tryAcquire: jest.fn() };

jest.mock("@/services/container", () => ({
  getAuthenticator: () => mockAuthenticator,
  getLoginThrottle: () => mockThrottle,
}));
jest.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }),
}));
jest.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
}));

function formData(entries: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

describe("login", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockThrottle.tryAcquire.mockReturnValue(true);
  });

  it("signs in and redirects to the localized dashboard", async () => {
    mockAuthenticator.signIn.mockResolvedValue({ ok: true });

    await expect(
      login({}, formData({ locale: "en", email: "Demo@Bix.dev", password: "demo12345" })),
    ).rejects.toThrow("REDIRECT:/en/dashboard");
    expect(mockAuthenticator.signIn).toHaveBeenCalledWith({
      email: "demo@bix.dev",
      password: "demo12345",
    });
  });

  it("returns invalid_input without calling the authenticator", async () => {
    const state = await login({}, formData({ locale: "en", email: "nope", password: "1" }));

    expect(state).toEqual({ error: "invalid_input", email: "nope" });
    expect(mockAuthenticator.signIn).not.toHaveBeenCalled();
  });

  it("refuses an over-budget client before checking the password", async () => {
    mockThrottle.tryAcquire.mockReturnValue(false);

    const state = await login(
      {},
      formData({ locale: "en", email: "demo@bix.dev", password: "demo12345" }),
    );

    expect(mockThrottle.tryAcquire).toHaveBeenCalledWith("203.0.113.7");
    expect(state).toEqual({ error: "too_many_attempts", email: "demo@bix.dev" });
    expect(mockAuthenticator.signIn).not.toHaveBeenCalled();
  });

  it("returns the authenticator's failure reason and keeps the email", async () => {
    mockAuthenticator.signIn.mockResolvedValue({ ok: false, reason: "invalid_credentials" });

    const state = await login(
      {},
      formData({ locale: "pt-BR", email: "demo@bix.dev", password: "wrongpass" }),
    );

    expect(state).toEqual({ error: "invalid_credentials", email: "demo@bix.dev" });
  });
});

describe("logout", () => {
  it("signs out and redirects to login, defaulting the locale", async () => {
    mockAuthenticator.signOut.mockResolvedValue();

    await expect(logout(formData({ locale: "xx" }))).rejects.toThrow("REDIRECT:/pt-BR/login");
    expect(mockAuthenticator.signOut).toHaveBeenCalled();
  });
});

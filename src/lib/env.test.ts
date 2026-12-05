import { parseHttpMode, parseServerEnv } from "./env";

describe("parseHttpMode", () => {
  it("uses demo mode when DEMO_MODE=true, with no API needed", () => {
    expect(parseHttpMode({ DEMO_MODE: "true" })).toEqual({ kind: "demo" });
    expect(parseHttpMode({ DEMO_MODE: "true", API_BASE_URL: "" })).toEqual({ kind: "demo" });
  });

  it("calls the API otherwise", () => {
    expect(parseHttpMode({ DEMO_MODE: "false", API_BASE_URL: "https://api.example.com" })).toEqual({
      kind: "live",
      baseUrl: "https://api.example.com",
    });
    expect(parseHttpMode({ API_BASE_URL: "http://localhost:4000/v1" })).toEqual({
      kind: "live",
      baseUrl: "http://localhost:4000/v1",
    });
  });

  it("requires API_BASE_URL outside demo mode", () => {
    expect(() => parseHttpMode({})).toThrow("API_BASE_URL is required unless DEMO_MODE=true");
    expect(() => parseHttpMode({ DEMO_MODE: "false", API_BASE_URL: "" })).toThrow(
      /API_BASE_URL is required/,
    );
  });

  it("rejects invalid values", () => {
    expect(() => parseHttpMode({ DEMO_MODE: "yes" })).toThrow("DEMO_MODE must be true or false");
    expect(() => parseHttpMode({ API_BASE_URL: "ftp://files.example.com" })).toThrow(
      "API_BASE_URL must be an http(s) URL",
    );
  });
});

describe("parseServerEnv", () => {
  const valid = {
    BETTER_AUTH_SECRET: "s".repeat(32),
    DEMO_USER_EMAIL: " Demo@Bix.dev ",
    DEMO_USER_PASSWORD: "demo12345",
  };

  it("accepts the demo account and normalizes its email like the login form", () => {
    expect(parseServerEnv(valid)).toMatchObject({ DEMO_USER_EMAIL: "demo@bix.dev" });
  });

  it.each(["demo pass 2024", "x".repeat(129), "short"])(
    "refuses a demo password the login form would reject: %j",
    (password) => {
      expect(() => parseServerEnv({ ...valid, DEMO_USER_PASSWORD: password })).toThrow(
        /DEMO_USER_PASSWORD/,
      );
    },
  );
});

import { shouldUseSecureCookies } from "./session-cookie";

describe("shouldUseSecureCookies", () => {
  it("follows the base URL protocol when it is set", () => {
    expect(shouldUseSecureCookies("https://bix.example", "development")).toBe(true);
    expect(shouldUseSecureCookies("http://localhost:3000", "production")).toBe(false);
  });

  describe("without a base URL", () => {
    // An explicit `undefined` falls back to process.env.BETTER_AUTH_URL, which CI sets.
    const originalBaseUrl = process.env.BETTER_AUTH_URL;

    beforeEach(() => {
      delete process.env.BETTER_AUTH_URL;
    });

    afterEach(() => {
      if (originalBaseUrl !== undefined) process.env.BETTER_AUTH_URL = originalBaseUrl;
    });

    it("falls back to NODE_ENV", () => {
      expect(shouldUseSecureCookies(undefined, "production")).toBe(true);
      expect(shouldUseSecureCookies(undefined, "development")).toBe(false);
    });
  });
});

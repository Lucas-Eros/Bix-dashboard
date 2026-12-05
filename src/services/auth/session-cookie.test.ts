import { shouldUseSecureCookies } from "./session-cookie";

describe("shouldUseSecureCookies", () => {
  it("follows the base URL protocol when it is set", () => {
    expect(shouldUseSecureCookies("https://bix.example", "development")).toBe(true);
    expect(shouldUseSecureCookies("http://localhost:3000", "production")).toBe(false);
  });

  it("falls back to the environment", () => {
    expect(shouldUseSecureCookies(undefined, "production")).toBe(true);
    expect(shouldUseSecureCookies(undefined, "development")).toBe(false);
  });
});

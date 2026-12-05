import { toSafeRelativePath } from "./safe-redirect";

describe("toSafeRelativePath", () => {
  it("keeps same-site relative paths with their query", () => {
    expect(toSafeRelativePath("/en/dashboard?state=TX", "/")).toBe("/en/dashboard?state=TX");
  });

  it.each([
    "//evil.com",
    "/\\evil.com",
    "https://evil.com/en",
    "javascript:alert(1)",
    "dashboard",
    "/en\n/dashboard",
    "",
  ])("rejects %j", (value) => {
    expect(toSafeRelativePath(value, "/fallback")).toBe("/fallback");
  });

  it("rejects non-string values", () => {
    expect(toSafeRelativePath(null, "/fallback")).toBe("/fallback");
    expect(toSafeRelativePath(42, "/fallback")).toBe("/fallback");
  });
});

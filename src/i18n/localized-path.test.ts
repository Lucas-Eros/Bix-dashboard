import { getPathnameLocale, stripLocale, swapLocale, withLocale } from "./localized-path";

describe("localized paths", () => {
  it("detects the locale prefix", () => {
    expect(getPathnameLocale("/en/dashboard")).toBe("en");
    expect(getPathnameLocale("/pt-BR")).toBe("pt-BR");
    expect(getPathnameLocale("/dashboard")).toBeUndefined();
    expect(getPathnameLocale("/english")).toBeUndefined();
  });

  it("strips the locale prefix", () => {
    expect(stripLocale("/en/dashboard")).toBe("/dashboard");
    expect(stripLocale("/en")).toBe("/");
    expect(stripLocale("/dashboard")).toBe("/dashboard");
  });

  it("adds a locale prefix", () => {
    expect(withLocale("en", "/dashboard")).toBe("/en/dashboard");
    expect(withLocale("pt-BR", "/")).toBe("/pt-BR");
    expect(withLocale("en", "login")).toBe("/en/login");
  });

  it("swaps the locale and keeps the query", () => {
    expect(swapLocale("/pt-BR/dashboard?state=TX&page=2", "en")).toBe(
      "/en/dashboard?state=TX&page=2",
    );
    expect(swapLocale("/en", "pt-BR")).toBe("/pt-BR");
    expect(swapLocale("/", "en")).toBe("/en");
  });
});

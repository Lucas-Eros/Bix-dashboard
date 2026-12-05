import { negotiateLocale } from "./negotiate-locale";

describe("negotiateLocale", () => {
  it("prefers a valid saved cookie over the browser language", () => {
    expect(negotiateLocale({ cookieLocale: "en", acceptLanguage: "pt-BR,pt;q=0.9" })).toBe("en");
  });

  it("ignores an unsupported cookie value", () => {
    expect(negotiateLocale({ cookieLocale: "fr", acceptLanguage: "en-US" })).toBe("en");
  });

  it("matches the exact tag case-insensitively", () => {
    expect(negotiateLocale({ acceptLanguage: "PT-br" })).toBe("pt-BR");
  });

  it("falls back to the base language", () => {
    expect(negotiateLocale({ acceptLanguage: "en-GB" })).toBe("en");
    expect(negotiateLocale({ acceptLanguage: "pt-PT" })).toBe("pt-BR");
  });

  it("respects quality weights", () => {
    expect(negotiateLocale({ acceptLanguage: "pt-BR;q=0.4, en;q=0.8" })).toBe("en");
  });

  it("skips unsupported languages and zero weights", () => {
    expect(negotiateLocale({ acceptLanguage: "de, fr;q=0.9, en;q=0" })).toBe("pt-BR");
    expect(negotiateLocale({ acceptLanguage: "de, en;q=0.5" })).toBe("en");
  });

  it("uses the default locale without signals", () => {
    expect(negotiateLocale({})).toBe("pt-BR");
    expect(negotiateLocale({ acceptLanguage: "*" })).toBe("pt-BR");
  });
});

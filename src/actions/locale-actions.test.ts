import { changeLocale } from "./locale-actions";

const mockCookieStore = { set: jest.fn() };

jest.mock("next/headers", () => ({ cookies: async () => mockCookieStore }));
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

describe("changeLocale", () => {
  beforeEach(() => mockCookieStore.set.mockClear());

  it("saves the preference and reloads the same page in the new locale", async () => {
    await expect(
      changeLocale(formData({ locale: "en", redirectTo: "/pt-BR/dashboard?state=TX" })),
    ).rejects.toThrow("REDIRECT:/en/dashboard?state=TX");

    expect(mockCookieStore.set).toHaveBeenCalledWith(
      "NEXT_LOCALE",
      "en",
      expect.objectContaining({ path: "/", httpOnly: true, sameSite: "lax" }),
    );
  });

  it("never redirects off-site", async () => {
    await expect(
      changeLocale(formData({ locale: "en", redirectTo: "https://evil.com/pt-BR" })),
    ).rejects.toThrow("REDIRECT:/en");
  });

  it("falls back to the default locale for unsupported values", async () => {
    await expect(changeLocale(formData({ locale: "fr", redirectTo: "/en/login" }))).rejects.toThrow(
      "REDIRECT:/pt-BR/login",
    );
  });
});

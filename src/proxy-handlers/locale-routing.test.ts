import { NextRequest } from "next/server";
import { localeRouting } from "./locale-routing";

function request(path: string, headers: Record<string, string> = {}) {
  return new NextRequest(new URL(path, "http://localhost:3000"), { headers });
}

describe("localeRouting", () => {
  it("passes through paths that already have a locale", async () => {
    expect(await localeRouting(request("/en/dashboard"))).toBeUndefined();
  });

  it("redirects to the saved locale, keeping path and query", async () => {
    const response = await localeRouting(
      request("/dashboard?state=TX", { cookie: "NEXT_LOCALE=en", "accept-language": "pt-BR" }),
    );
    expect(response?.status).toBe(307);
    expect(response?.headers.get("location")).toBe("http://localhost:3000/en/dashboard?state=TX");
  });

  it("uses the browser language when there is no saved preference", async () => {
    const response = await localeRouting(request("/", { "accept-language": "en-US,en;q=0.9" }));
    expect(response?.headers.get("location")).toBe("http://localhost:3000/en");
  });

  it("falls back to the default locale", async () => {
    const response = await localeRouting(request("/login"));
    expect(response?.headers.get("location")).toBe("http://localhost:3000/pt-BR/login");
  });
});

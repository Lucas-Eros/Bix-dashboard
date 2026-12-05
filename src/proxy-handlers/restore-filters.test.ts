import { NextRequest } from "next/server";
import { restoreFilters } from "./restore-filters";

function request(
  path: string,
  { cookie, method = "GET" }: { cookie?: string; method?: string } = {},
) {
  return new NextRequest(new URL(path, "http://localhost:3000"), {
    method,
    headers: cookie ? { cookie } : {},
  });
}

const savedCookie = `dashboard_filters=${encodeURIComponent("state=TX&from=2023-01-01")}`;

describe("restoreFilters", () => {
  it.each(["/en/dashboard", "/pt-BR/dashboard", "/en/dashboard/transactions"])(
    "restores saved filters on %s",
    async (path) => {
      const response = await restoreFilters(request(path, { cookie: savedCookie }));
      expect(response?.headers.get("location")).toBe(
        `http://localhost:3000${path}?from=2023-01-01&state=TX`,
      );
    },
  );

  it("keeps filters already in the URL", async () => {
    expect(
      await restoreFilters(request("/en/dashboard?state=NY", { cookie: savedCookie })),
    ).toBeUndefined();
  });

  it("leaves a page link alone, since pagination links carry their own filters", async () => {
    expect(
      await restoreFilters(request("/en/dashboard/transactions?page=2", { cookie: savedCookie })),
    ).toBeUndefined();
  });

  it("does nothing without a cookie, on other pages or for Server Actions", async () => {
    expect(await restoreFilters(request("/en/dashboard"))).toBeUndefined();
    expect(await restoreFilters(request("/en/login", { cookie: savedCookie }))).toBeUndefined();
    expect(
      await restoreFilters(request("/en/dashboard", { cookie: savedCookie, method: "POST" })),
    ).toBeUndefined();
  });

  it("drops invalid cookie content instead of redirecting with it", async () => {
    const response = await restoreFilters(
      request("/en/dashboard", {
        cookie: `dashboard_filters=${encodeURIComponent("from=nope&x=1")}`,
      }),
    );
    expect(response).toBeUndefined();
  });
});

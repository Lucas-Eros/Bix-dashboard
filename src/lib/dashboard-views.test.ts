import { DASHBOARD_VIEWS, findDashboardView, parseDashboardView } from "./dashboard-views";

describe("dashboard views", () => {
  it("parses known view names and falls back to the overview", () => {
    expect(parseDashboardView("transactions")).toBe("transactions");
    expect(parseDashboardView("overview")).toBe("overview");
    expect(parseDashboardView("https://evil.com")).toBe("overview");
    expect(parseDashboardView("toString")).toBe("overview");
    expect(parseDashboardView(null)).toBe("overview");
  });

  it("finds the view of a locale-free path", () => {
    expect(findDashboardView(DASHBOARD_VIEWS.overview)).toBe("overview");
    expect(findDashboardView("/dashboard/transactions")).toBe("transactions");
    expect(findDashboardView("/dashboard/other")).toBeUndefined();
    expect(findDashboardView("/login")).toBeUndefined();
  });
});

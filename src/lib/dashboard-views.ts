/**
 * Locale-free paths of the signed-in views. Every view shows data for the same global filters,
 * so the filter form says which view it belongs to and is sent back to that view.
 */
export const DASHBOARD_VIEWS = {
  overview: "/dashboard",
  transactions: "/dashboard/transactions",
} as const;

export type DashboardView = keyof typeof DASHBOARD_VIEWS;

const DEFAULT_VIEW: DashboardView = "overview";

function isDashboardView(value: unknown): value is DashboardView {
  return typeof value === "string" && Object.hasOwn(DASHBOARD_VIEWS, value);
}

/** Reads a view name from untrusted input (a form field); unknown values fall back to the overview. */
export function parseDashboardView(value: unknown): DashboardView {
  return isDashboardView(value) ? value : DEFAULT_VIEW;
}

/** The view a locale-free pathname points to: `/dashboard/transactions` → `transactions`. */
export function findDashboardView(path: string): DashboardView | undefined {
  return (Object.keys(DASHBOARD_VIEWS) as DashboardView[]).find(
    (view) => DASHBOARD_VIEWS[view] === path,
  );
}

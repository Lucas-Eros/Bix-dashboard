import { CardSurface } from "@/components/ui/card.styles";
import { Pagination } from "@/components/ui/pagination";
import type { Dictionary } from "@/i18n/dictionary";
import type { Locale } from "@/i18n/locales";
import { withLocale } from "@/i18n/localized-path";
import { DASHBOARD_VIEWS, type DashboardView } from "@/lib/dashboard-views";
import type { DashboardContext } from "@/services/dashboard/dashboard-context";
import {
  getChartSeries,
  getDashboardSummary,
  getDatasetBounds,
  getFacetOptions,
  getRecentTransactions,
  getTransactionsPage,
} from "@/services/dashboard/dashboard-queries";
import type { DashboardFilters } from "@/services/filters/dashboard-filters";
import { serializeFilters } from "@/services/filters/filter-query";
import { ChartsSection } from "./charts/charts-section";
import { FiltersBar } from "./filters-bar";
import { RecentTransactions } from "./recent-transactions";
import { SummaryCards } from "./summary-cards";
import { TransactionsTable } from "./transactions-table";

/**
 * Async Server Components, one per section of the signed-in views. Each awaits the shared
 * request context and its own cached query, so they stream independently behind their
 * Suspense boundaries.
 */
type SectionProps = {
  context: Promise<DashboardContext>;
  dictionary: Dictionary;
};

/** Grid slots handed down by the page; each section renders cards, not a wrapper. */
type Placement<Slot extends string> = { areas?: Partial<Record<Slot, string>> };

/** URL of a view carrying the given filters (and page), so links keep the global filters. */
function viewHref(locale: Locale, view: DashboardView, filters: DashboardFilters, page?: number) {
  const path = withLocale(locale, DASHBOARD_VIEWS[view]);
  const query = serializeFilters(filters, page).toString();
  return query ? `${path}?${query}` : path;
}

export async function FiltersSection({
  context,
  dictionary,
  view,
}: SectionProps & { view: DashboardView }) {
  const { locale, filters } = await context;
  const [facets, bounds] = await Promise.all([getFacetOptions(filters), getDatasetBounds()]);

  return (
    <FiltersBar
      locale={locale}
      view={view}
      labels={dictionary.filters}
      filters={filters}
      facets={facets}
      bounds={bounds}
    />
  );
}

export async function SummarySection({
  context,
  dictionary,
  areas,
}: SectionProps & Placement<"balance" | "insights">) {
  const { locale, filters, now } = await context;
  const summary = await getDashboardSummary(filters, now);
  return (
    <SummaryCards locale={locale} labels={dictionary.summary} summary={summary} areas={areas} />
  );
}

export async function ChartsSectionAsync({
  context,
  dictionary,
  areas,
}: SectionProps & Placement<"volume" | "trend" | "activity">) {
  const { locale, filters, now } = await context;
  const charts = await getChartSeries(filters, now);
  return <ChartsSection locale={locale} labels={dictionary.charts} charts={charts} areas={areas} />;
}

export async function RecentTransactionsSection({
  context,
  dictionary,
  area,
}: SectionProps & { area?: string }) {
  const { locale, filters, now } = await context;
  const recent = await getRecentTransactions(filters, now);

  return (
    <RecentTransactions
      locale={locale}
      labels={dictionary.transactions}
      recent={recent}
      viewAllHref={viewHref(locale, "transactions", filters)}
      area={area}
    />
  );
}

export async function TransactionsSection({ context, dictionary }: SectionProps) {
  const { locale, filters, page, now } = await context;
  const transactionsPage = await getTransactionsPage(filters, page, now);

  return (
    <CardSurface aria-label={dictionary.transactions.title}>
      <TransactionsTable locale={locale} labels={dictionary.transactions} page={transactionsPage} />
      <Pagination
        page={transactionsPage.page}
        totalPages={transactionsPage.totalPages}
        labels={dictionary.pagination}
        hrefForPage={(target) => viewHref(locale, "transactions", filters, target)}
      />
    </CardSurface>
  );
}

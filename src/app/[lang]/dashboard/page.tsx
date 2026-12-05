import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ChartsSectionAsync,
  FiltersSection,
  RecentTransactionsSection,
  SummarySection,
} from "@/components/dashboard/dashboard-sections";
import {
  ChartsSkeleton,
  FiltersSkeleton,
  RecentTransactionsSkeleton,
  SummarySkeleton,
} from "@/components/dashboard/dashboard-skeletons";
import { PageHeader } from "@/components/layout/page-header";
import { getDictionary } from "@/i18n/get-dictionary";
import { hasLocale } from "@/i18n/locales";
import { resolveDashboardContext } from "@/services/dashboard/dashboard-context";
import { CHART_AREAS, OVERVIEW_AREAS, SUMMARY_AREAS } from "./overview-areas";
import { PendingBoard } from "./overview.styles";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/dashboard">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { dashboard } = await getDictionary(lang);
  return { title: dashboard.title };
}

/**
 * Overview: a grid of cards for the global filters. The heading and the grid are static; every
 * data section streams in behind its own boundary and drops its cards into named grid areas, so
 * skeletons hold the same places. The request context (session, filters from the URL, reference
 * time) is resolved once and shared as a promise, so nothing request-specific blocks the shell.
 */
export default async function DashboardPage({
  params,
  searchParams,
}: PageProps<"/[lang]/dashboard">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);
  const context = resolveDashboardContext(lang, searchParams);
  const loading = dictionary.common.loading;

  return (
    <>
      <PageHeader
        title={dictionary.dashboard.heading}
        description={dictionary.dashboard.description}
        labels={dictionary.common}
        language={{ locale: lang, label: dictionary.localeSwitcher.label }}
        actions={
          <Suspense fallback={<FiltersSkeleton label={loading} />}>
            <FiltersSection context={context} dictionary={dictionary} view="overview" />
          </Suspense>
        }
      />

      <PendingBoard>
        <Suspense fallback={<ChartsSkeleton label={loading} areas={CHART_AREAS} />}>
          <ChartsSectionAsync context={context} dictionary={dictionary} areas={CHART_AREAS} />
        </Suspense>

        <Suspense fallback={<SummarySkeleton areas={SUMMARY_AREAS} />}>
          <SummarySection context={context} dictionary={dictionary} areas={SUMMARY_AREAS} />
        </Suspense>

        <Suspense fallback={<RecentTransactionsSkeleton area={OVERVIEW_AREAS.recent} />}>
          <RecentTransactionsSection
            context={context}
            dictionary={dictionary}
            area={OVERVIEW_AREAS.recent}
          />
        </Suspense>
      </PendingBoard>
    </>
  );
}

import {
  ChartsSkeleton,
  PageHeaderSkeleton,
  RecentTransactionsSkeleton,
  SummarySkeleton,
} from "@/components/dashboard/dashboard-skeletons";
import { getCurrentLocale } from "@/i18n/current-locale";
import { getDictionary } from "@/i18n/get-dictionary";
import { CHART_AREAS, OVERVIEW_AREAS, SUMMARY_AREAS } from "./overview-areas";
import { Board } from "./overview.styles";

/** The overview's shape, shimmering, until its static shell arrives. */
export default async function DashboardLoading() {
  const { common } = await getDictionary(await getCurrentLocale());
  return (
    <>
      <PageHeaderSkeleton label={common.loading} />
      <Board>
        <ChartsSkeleton areas={CHART_AREAS} />
        <SummarySkeleton areas={SUMMARY_AREAS} />
        <RecentTransactionsSkeleton area={OVERVIEW_AREAS.recent} />
      </Board>
    </>
  );
}

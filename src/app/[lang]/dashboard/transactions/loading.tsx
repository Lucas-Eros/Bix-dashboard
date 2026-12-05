import {
  PageHeaderSkeleton,
  TransactionsSkeleton,
} from "@/components/dashboard/dashboard-skeletons";
import { getCurrentLocale } from "@/i18n/current-locale";
import { getDictionary } from "@/i18n/get-dictionary";

/** The transactions table's shape, shimmering, until its static shell arrives. */
export default async function TransactionsLoading() {
  const { common } = await getDictionary(await getCurrentLocale());
  return (
    <>
      <PageHeaderSkeleton label={common.loading} />
      <TransactionsSkeleton />
    </>
  );
}

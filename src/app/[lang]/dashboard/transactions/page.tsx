import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FiltersSection, TransactionsSection } from "@/components/dashboard/dashboard-sections";
import { FiltersSkeleton, TransactionsSkeleton } from "@/components/dashboard/dashboard-skeletons";
import { PendingRegion } from "@/components/ui/pending-region";
import { PageHeader } from "@/components/layout/page-header";
import { getDictionary } from "@/i18n/get-dictionary";
import { hasLocale } from "@/i18n/locales";
import { resolveDashboardContext } from "@/services/dashboard/dashboard-context";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/dashboard/transactions">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { transactions } = await getDictionary(lang);
  return { title: transactions.title };
}

/**
 * Full transaction history for the global filters, paginated through the URL.
 * Same structure as the overview: a static shell, with each data section streamed in.
 */
export default async function TransactionsPage({
  params,
  searchParams,
}: PageProps<"/[lang]/dashboard/transactions">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);
  const context = resolveDashboardContext(lang, searchParams);
  const loading = dictionary.common.loading;

  return (
    <>
      <PageHeader
        title={dictionary.transactions.heading}
        description={dictionary.transactions.description}
        labels={dictionary.common}
        language={{ locale: lang, label: dictionary.localeSwitcher.label }}
        actions={
          <Suspense fallback={<FiltersSkeleton label={loading} />}>
            <FiltersSection context={context} dictionary={dictionary} view="transactions" />
          </Suspense>
        }
      />

      <PendingRegion>
        <Suspense fallback={<TransactionsSkeleton label={loading} />}>
          <TransactionsSection context={context} dictionary={dictionary} />
        </Suspense>
      </PendingRegion>
    </>
  );
}

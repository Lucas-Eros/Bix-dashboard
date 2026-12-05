import { notFound } from "next/navigation";
import { PendingProvider } from "@/components/ui/pending-region";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Sidebar } from "@/components/layout/sidebar";
import { getDictionary } from "@/i18n/get-dictionary";
import { hasLocale } from "@/i18n/locales";

/**
 * Dashboard-only chrome. It reads no cookies or session (auth is checked by the page and the
 * proxy), so the sidebar is part of the prerendered static shell.
 */
export default async function DashboardLayout({
  children,
  params,
}: LayoutProps<"/[lang]/dashboard">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);

  return (
    <DashboardShell
      menuLabel={dictionary.navigation.toggleMenu}
      sidebar={<Sidebar locale={lang} dictionary={dictionary} />}
    >
      <PendingProvider>{children}</PendingProvider>
    </DashboardShell>
  );
}

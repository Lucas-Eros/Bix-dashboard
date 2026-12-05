import { notFound, redirect } from "next/navigation";
import { hasLocale } from "@/i18n/locales";
import { withLocale } from "@/i18n/localized-path";

/**
 * Entry page: the app starts at the login. The proxy already redirects `/{lang}` (to the
 * dashboard when the session is valid); this only covers requests that skip the proxy.
 */
export default async function EntryPage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  redirect(withLocale(lang, "/login"));
}

import type { Locale } from "@/i18n/locales";

const formatterCache = new Map<string, Intl.NumberFormat>();

function getFormatter(locale: Locale, currency: string, compact: boolean): Intl.NumberFormat {
  const key = `${locale}|${currency}|${compact}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency.toUpperCase(),
      ...(compact ? { notation: "compact", maximumFractionDigits: 1 } : {}),
    });
    formatterCache.set(key, formatter);
  }
  return formatter;
}

/** Formats an amount in cents. The currency comes from the data; the locale only shapes the output. */
export function formatCurrency(amountCents: number, currency: string, locale: Locale): string {
  return getFormatter(locale, currency, false).format(amountCents / 100);
}

/** Short form for chart axes, e.g. `R$ 12 mil` / `R$12K`. */
export function formatCompactCurrency(
  amountCents: number,
  currency: string,
  locale: Locale,
): string {
  return getFormatter(locale, currency, true).format(amountCents / 100);
}

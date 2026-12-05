import type { PluralMessage } from "./dictionary";
import type { Locale } from "./locales";

type MessageValues = Record<string, string | number>;

/** Replaces `{name}` placeholders with the given values. Unknown placeholders are kept. */
export function formatMessage(template: string, values: MessageValues): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in values ? String(values[name]) : placeholder,
  );
}

const pluralRulesCache = new Map<Locale, Intl.PluralRules>();

function getPluralRules(locale: Locale): Intl.PluralRules {
  let rules = pluralRulesCache.get(locale);
  if (!rules) {
    rules = new Intl.PluralRules(locale);
    pluralRulesCache.set(locale, rules);
  }
  return rules;
}

/** Picks the plural form for `count` and fills `{count}` with the localized number. */
export function formatPlural(locale: Locale, message: PluralMessage, count: number): string {
  if (count === 0 && message.zero) return formatMessage(message.zero, { count: 0 });
  const form = getPluralRules(locale).select(count) === "one" ? message.one : message.other;
  return formatMessage(form, { count: count.toLocaleString(locale) });
}

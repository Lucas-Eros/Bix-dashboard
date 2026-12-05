"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { changeLocale } from "@/actions/locale-actions";
import { LOCALE_NAMES, LOCALES, type Locale } from "@/i18n/locales";
import { Code, FullName, Globe, Option, SwitcherForm } from "./locale-switcher.styles";

type LocaleSwitcherProps = {
  currentLocale: Locale;
  label: string;
  /** A raised pill with the language codes ("PT", "EN"), for the dashboard header. */
  compact?: boolean;
};

type LocaleSwitcherFormProps = LocaleSwitcherProps & {
  query: string;
};

/**
 * Language toggle that keeps the current path and query. Each option is a submit button,
 * so it also works before hydration. The query is read behind a Suspense boundary because
 * `useSearchParams` suspends while prerendering.
 */
export function LocaleSwitcher(props: LocaleSwitcherProps) {
  return (
    <Suspense fallback={<LocaleSwitcherForm {...props} query="" />}>
      <LocaleSwitcherWithQuery {...props} />
    </Suspense>
  );
}

function LocaleSwitcherWithQuery(props: LocaleSwitcherProps) {
  const searchParams = useSearchParams();
  return <LocaleSwitcherForm {...props} query={searchParams.toString()} />;
}

function LocaleSwitcherForm({ currentLocale, label, compact, query }: LocaleSwitcherFormProps) {
  const pathname = usePathname();
  const currentUrl = query ? `${pathname}?${query}` : pathname;

  return (
    <SwitcherForm action={changeLocale} $compact={compact} aria-label={label}>
      <input type="hidden" name="redirectTo" value={currentUrl} />
      {compact ? <Globe /> : null}
      {LOCALES.map((locale) => (
        <Option
          key={locale}
          type="submit"
          name="locale"
          value={locale}
          lang={locale}
          aria-label={LOCALE_NAMES[locale]}
          title={compact ? LOCALE_NAMES[locale] : undefined}
          aria-pressed={locale === currentLocale}
          disabled={locale === currentLocale}
          $compact={compact}
        >
          <FullName $compact={compact}>{LOCALE_NAMES[locale]}</FullName>
          <Code $compact={compact} aria-hidden="true">
            {locale.slice(0, 2).toUpperCase()}
          </Code>
        </Option>
      ))}
    </SwitcherForm>
  );
}

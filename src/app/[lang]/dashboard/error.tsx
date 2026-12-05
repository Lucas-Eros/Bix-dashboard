"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";
import { COMMON_TEXTS } from "@/i18n/common-texts";
import { DEFAULT_LOCALE, hasLocale } from "@/i18n/locales";
import { ErrorCard, ErrorDescription, ErrorTitle, RetryButton } from "./error.styles";

/**
 * Error boundaries are Client Components and only receive `error` and `retry`, so the texts
 * come from the `common` slice of the dictionaries (not the whole files), chosen by `[lang]`.
 */
export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  const { lang } = useParams<{ lang: string }>();
  const texts = COMMON_TEXTS[hasLocale(lang) ? lang : DEFAULT_LOCALE];

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorCard role="alert">
      <ErrorTitle>{texts.errorTitle}</ErrorTitle>
      <ErrorDescription>{texts.errorDescription}</ErrorDescription>
      <RetryButton type="button" onClick={() => retry()}>
        {texts.retry}
      </RetryButton>
    </ErrorCard>
  );
}

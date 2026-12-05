import { DEFAULT_LOCALE, hasLocale, LOCALES, type Locale } from "./locales";

type LocaleSignals = {
  /** Value of the preference cookie, if any. */
  cookieLocale?: string | null;
  /** Raw `Accept-Language` request header, if any. */
  acceptLanguage?: string | null;
};

type WeightedTag = { tag: string; quality: number };

function parseAcceptLanguage(header: string): WeightedTag[] {
  return header
    .split(",")
    .map((part) => {
      const [rawTag = "", ...params] = part.trim().split(";");
      const qualityParam = params.find((param) => param.trim().startsWith("q="));
      const quality = qualityParam ? Number(qualityParam.trim().slice(2)) : 1;
      return { tag: rawTag.trim().toLowerCase(), quality: Number.isFinite(quality) ? quality : 0 };
    })
    .filter(({ tag, quality }) => tag.length > 0 && tag !== "*" && quality > 0)
    .sort((a, b) => b.quality - a.quality);
}

function baseLanguage(tag: string): string {
  return tag.split("-")[0] ?? tag;
}

function matchTag(tag: string): Locale | undefined {
  const exact = LOCALES.find((locale) => locale.toLowerCase() === tag);
  if (exact) return exact;
  return LOCALES.find((locale) => baseLanguage(locale.toLowerCase()) === baseLanguage(tag));
}

/**
 * Picks the locale for a request: saved preference first, then the browser's
 * `Accept-Language` (exact tag, then base language), then the default.
 */
export function negotiateLocale({ cookieLocale, acceptLanguage }: LocaleSignals): Locale {
  if (hasLocale(cookieLocale)) return cookieLocale;

  if (acceptLanguage) {
    for (const { tag } of parseAcceptLanguage(acceptLanguage)) {
      const match = matchTag(tag);
      if (match) return match;
    }
  }

  return DEFAULT_LOCALE;
}

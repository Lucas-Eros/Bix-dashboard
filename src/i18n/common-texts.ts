import type { Dictionary } from "./dictionary";
import { enCommon } from "./dictionaries/en-common";
import { ptBRCommon } from "./dictionaries/pt-br-common";
import type { Locale } from "./locales";

/**
 * The `common` slice of every dictionary, for Client Components that can't receive the
 * dictionary as a prop (error boundaries only get `error` and `retry`).
 */
export const COMMON_TEXTS = {
  en: enCommon,
  "pt-BR": ptBRCommon,
} satisfies Record<Locale, Dictionary["common"]>;

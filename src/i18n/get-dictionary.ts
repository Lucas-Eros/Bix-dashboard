import "server-only";
import type { Dictionary } from "./dictionary";
import type { Locale } from "./locales";

const dictionaryLoaders: Record<Locale, () => Promise<Dictionary>> = {
  "pt-BR": () => import("./dictionaries/pt-br").then((module) => module.ptBR),
  en: () => import("./dictionaries/en").then((module) => module.en),
};

/** Loads only the requested locale's texts, on the server. */
export function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaryLoaders[locale]();
}

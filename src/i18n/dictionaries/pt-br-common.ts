import type { Dictionary } from "../dictionary";

/** Shared texts, in their own module so Client Components can import them alone. */
export const ptBRCommon = {
  loading: "Carregando…",
  retry: "Tentar novamente",
  errorTitle: "Algo deu errado",
  errorDescription: "Não foi possível carregar este conteúdo.",
  notFoundTitle: "Página não encontrada",
  notFoundDescription: "O endereço acessado não existe.",
  backHome: "Voltar para o início",
  copyLink: "Copiar o link desta visão",
  linkCopied: "Link copiado",
} satisfies Dictionary["common"];

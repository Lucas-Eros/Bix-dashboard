# Bix Dashboard

Dashboard financeiro para analisar saldos, receitas, despesas, transações pendentes e o histórico
de transações do conjunto `transactions.json`. Feito com **Next.js 16 (App Router) + TypeScript**,
com login, filtros globais persistidos, gráficos e interface em **português e inglês**.

> **Demo:** https://dogfolio-delta.vercel.app
>
> **Credenciais de demonstração:** `demo@bix.dev` / `demo12345` (configuráveis por variável de ambiente).

English summary at the [end of this file](#english-summary).

---

## Requisitos do desafio

| Requisito                                                 | Onde está                                                                                                                                                          |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Página de login e dashboard protegido                     | Login como tela inicial; `proxy.ts` e DAL (`services/auth/session-dal.ts`) validam a sessão com o `getSession` do Better Auth                                      |
| Filtros globais e dinâmicos, todo o conteúdo atualizado   | `FiltersBar` (rascunho aplicado pelo botão "Aplicar") + Server Action `applyFilters`; cards, gráficos e transações leem os mesmos filtros da URL; opções facetadas |
| Cards de receitas, despesas, pendentes e saldo            | `SummaryCards` + `services/analytics/summary-metrics.ts`                                                                                                           |
| Gráfico de barras empilhadas e gráfico de linhas          | Volume por indústria (barras empilhadas) e receitas/despesas/saldo acumulado (linhas), com Recharts                                                                |
| Filtro por datas, contas, indústrias e estado             | `services/filters/*`                                                                                                                                               |
| Sidebar exclusiva do dashboard com Home e Logout          | `app/[lang]/dashboard/layout.tsx` + `components/layout/sidebar.tsx` (grupo Dashboard com Visão geral, que é a Home, e Transações; botão Sair)                      |
| Persistir sessão e filtros sem banco de dados             | Sessão em cookie criptografado (Better Auth, JWE, 7 dias); filtros na URL + cookie `dashboard_filters`                                                             |
| Responsivo e interativo                                   | Grade de 12 colunas que passa a 2 e a 1 coluna; sidebar recolhível no desktop e gaveta no celular; conferido de 375 px a 1366 px                                   |
| Next.js e TypeScript                                      | Next.js 16.4, React 19, TypeScript estrito                                                                                                                         |
| Estilização com styled-components                         | styled-components 6 em todos os componentes, com tokens de design globais (`src/styles/tokens.ts`) expostos como variáveis CSS (ver [Estilos](#estilos))           |
| README com instalação                                     | Este arquivo                                                                                                                                                       |
| Usar o `transactions.json` sem alterá-lo                  | `data/transactions.json`, byte a byte igual ao original (teste de checksum SHA-256), servido pelo modo demo do cliente HTTP                                        |
| Opcionais: deploy, libs de gráfico, testes, cache do Next | Pronto para Vercel; Recharts; 227 testes unitários e de componente; `'use cache'` com `cacheLife`/`cacheTag`                                                       |

## Como rodar

Requisitos: **Node.js ≥ 20.9** (o CI usa Node 24) e npm.

```bash
npm ci
cp .env.example .env.local      # no Windows (PowerShell): Copy-Item .env.example .env.local
```

Gere um segredo e coloque em `BETTER_AUTH_SECRET` no `.env.local`:

```bash
openssl rand -base64 32
# ou: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

```bash
npm run dev          # http://localhost:3000
```

Para rodar como em produção: `npm run build && npm start`.

### Variáveis de ambiente

| Variável             | Obrigatória | Descrição                                                                                    |
| -------------------- | ----------- | -------------------------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET` | sim         | Segredo (≥ 32 caracteres) que assina e criptografa os cookies de sessão                      |
| `BETTER_AUTH_URL`    | produção    | URL pública do app (`https://…` ativa cookies `Secure`). Localmente: `http://localhost:3000` |
| `DEMO_USER_EMAIL`    | sim         | E-mail do usuário de demonstração                                                            |
| `DEMO_USER_PASSWORD` | sim         | Senha do usuário de demonstração (mín. 8 caracteres)                                         |
| `DEMO_MODE`          | não         | `true`: o cliente HTTP responde com `data/transactions.json`. `false` (padrão): chama a API  |
| `API_BASE_URL`       | sem demo    | URL base da API (`http(s)://…`), obrigatória quando `DEMO_MODE` não é `true`                 |

O `.env.example` já vem com `DEMO_MODE=true`, então o projeto roda sem backend.

### Scripts

| Script                                    | O que faz                                       |
| ----------------------------------------- | ----------------------------------------------- |
| `npm run dev`                             | Servidor de desenvolvimento                     |
| `npm run build` / `npm start`             | Build e servidor de produção                    |
| `npm test` / `npm run test:coverage`      | Testes (Jest + Testing Library) / com cobertura |
| `npm run lint`                            | ESLint                                          |
| `npm run typecheck`                       | Gera os tipos de rota do Next e roda `tsc`      |
| `npm run format` / `npm run format:check` | Prettier                                        |

## Arquitetura

```
data/transactions.json        dataset original (não alterado)
src/
├─ proxy.ts                   cadeia de handlers: localeRouting → authGuard → restoreFilters
├─ app/[lang]/                rotas finas: login (tela inicial), dashboard e dashboard/transactions (layout com sidebar)
├─ app/api/auth/[...all]/     handler do Better Auth
├─ actions/                   Server Actions: login/logout, filtros, idioma
├─ components/                UI (ui/, layout/, auth/, dashboard/) — Server Components por padrão
├─ hooks/                     hooks de cliente (formulário de filtros, debounce)
├─ i18n/                      locales, dicionários tipados, negociação de idioma
├─ lib/                       utilitários: cliente HTTP (demo/live), env, moeda, datas, fuso, redirect seguro, telas
├─ proxy-handlers/            cada responsabilidade do proxy em um handler
├─ services/                  regras de negócio e acesso a dados (server-only)
│  ├─ auth/                   portas Authenticator/SessionReader, gateway Better Auth, DAL
│  ├─ transactions/           domínio, schema zod, mapper, repositório (via cliente HTTP), relógio, política de liquidação
│  ├─ filters/                filtros, codec da URL, critérios, facetas, store em cookie
│  ├─ analytics/              métricas dos cards, séries dos gráficos, paginação
│  ├─ dashboard/              service (regras) + queries ('use cache') + contexto da requisição
│  └─ container.ts            composition root
├─ styles/                    tokens de design, tema, breakpoints, reset global e registry de SSR (styled-components)
└─ types/                     DTOs entre servidor e UI
```

Telas autenticadas, ambas com os mesmos filtros globais:

- **Dashboard** (`/[lang]/dashboard`): filtros, cards, gráficos e as **6 últimas transações**, com
  link para o histórico completo que mantém os filtros.
- **Transações** (`/[lang]/dashboard/transactions`): filtros e o histórico completo em tabela,
  paginado pela URL (25 por página, das mais recentes para as mais antigas).

Fluxo de cada tela: a página é um shell estático (cabeçalho e sidebar pré-renderizados). Cada
seção (filtros, cards, gráficos, transações) é um Server Component assíncrono dentro do próprio
`<Suspense>`. Todas compartilham uma promise com o contexto da requisição: sessão verificada,
filtros lidos da URL e validados, e horário de referência. Cada seção chama sua query cacheada e
entrega DTOs prontos para os componentes.

### Fonte de dados: cliente HTTP com modo demo

Toda leitura de dados passa por um único utilitário, `src/lib/http-client.ts`. Ele lê o modo da
variável de ambiente e decide como responder:

| Modo                    | Como responde                                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------------------------------- |
| demo (`DEMO_MODE=true`) | Cada caminho da API é atendido por um arquivo local: `GET /transactions` → `data/transactions.json`. Sem rede. |
| live (padrão)           | `fetch` real para `API_BASE_URL` + caminho, com timeout de 10 s e erro único (`HttpError`).                    |

O repositório de transações (`services/transactions/api-transaction-repository.ts`) sempre chama
`getJson("/transactions")` e não sabe qual modo está ativo. A resposta é validada com o mesmo
schema zod nos dois modos, então a API futura deve devolver a lista no formato do
`transactions.json`. Para outro endpoint, basta adicioná-lo em `API_PATHS` e, para o modo demo, em
`DEMO_RESPONSE_FILES`. As variáveis são validadas com zod em `lib/env.ts`, separadas das de auth.

### SOLID na prática

| Princípio | Exemplos                                                                                                                                                                                                                                            |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **S**     | Schema valida, mapper converte, repositório lê, critério filtra uma dimensão, métrica calcula um número, formatador formata, Server Action orquestra e devolve **códigos** de erro (o texto é da UI), `dashboard-queries.ts` só cuida do cache.     |
| **O**     | Novos filtros são novos `FilterCriterion`. Novos cards são novos `SummaryMetric`. A granularidade é uma `TimeBucketStrategy`, a pendência é uma `SettlementPolicy` e o proxy é uma cadeia de `ProxyHandler`. Um idioma novo é um dicionário a mais. |
| **L**     | `HttpClient` (demo ou fetch), `TransactionReader` (API ou memória), `Clock` (sistema ou fixo), `FilterStore` e `Authenticator`/`SessionReader` têm implementações intercambiáveis, usadas nos testes.                                               |
| **I**     | Interfaces pequenas: `getJson`, `findAll`, `now`, `isPending`, `signIn/signOut`, `getSessionUser`, `load/save/clear`. Componentes recebem só a fatia do dicionário de que precisam.                                                                 |
| **D**     | Services recebem portas por parâmetro e `container.ts` é o único que conhece implementações. Nenhum componente importa `better-auth`.                                                                                                               |

## Cache de dados do Next.js

Com `cacheComponents: true` e `partialPrefetching: true`:

- **Queries derivadas** (`services/dashboard/dashboard-queries.ts`): resumo, séries, últimas
  transações, página do histórico, limites de datas, opções de filtro e normalização dos filtros
  usam `'use cache'` com `cacheLife('dataset')` (perfil próprio no `next.config.ts`) e
  `cacheTag('transactions')`. A chave é formada pelos argumentos (filtros canônicos, página e
  horário de referência), e o resultado é compartilhado entre idiomas porque os DTOs não dependem
  de idioma.
- **Horário de referência** para a regra de pendente: arredondado ao minuto, obtido depois de
  `io()`, para requisições no mesmo minuto reaproveitarem as entradas.
- **Sessão**: `React.cache` na DAL (memoização por renderização, como recomenda o guia de auth).
- **Invalidação**: não há gatilho, porque o arquivo do modo demo só muda em um novo deploy, e
  a chave do `'use cache'` inclui o ID do build. Se o dado passasse a mudar, uma Server Action chamaria
  `updateTag('transactions')` e esvaziaria também o memo do repositório (descrito abaixo), que
  senão serviria a lista antiga por até 5 minutos.
- **Dataset bruto fora do `'use cache'` (decisão medida).** O dataset normalizado tem cerca de
  10 MB serializado e custa ~65–80 ms por ida e volta de serialização, contra ~0 ms de um memo em
  memória. O repositório guarda a lista carregada por 5 minutos (a janela `stale` do perfil) e
  divide uma única carga entre chamadas simultâneas. Ele só é consultado quando uma query derivada
  não está no cache.

Para ver os hits: `NEXT_PRIVATE_DEBUG_CACHE=1 npm start` e navegue pelo dashboard. Aparecem linhas
como `'use cache' … cache handler hit`.

## Autenticação (Better Auth sem banco)

- `betterAuth` com `memoryAdapter`. O usuário demo é semeado de forma idempotente a partir das
  variáveis de ambiente, com o hash de senha do próprio Better Auth. O cadastro fica desabilitado.
- Sessão de **7 dias** em cookie, com **cookie cache JWE** (criptografado com
  `BETTER_AUTH_SECRET`) válido pelo mesmo período. A validação lê o cookie, não a memória. Por
  isso a sessão sobrevive a reinícios do servidor e a instâncias serverless diferentes; isso foi
  verificado reiniciando o servidor com o mesmo cookie.
- **A tela inicial é o login.** `/` e `/{lang}` abrem o login, ou vão direto para o dashboard se
  a sessão for válida.
- **Token nulo, inválido ou expirado volta para o login.** O `proxy.ts` valida a sessão com o
  próprio `auth.api.getSession` do Better Auth, pela mesma porta `SessionReader` usada pelas
  páginas. Essa checagem cobre:
  - a assinatura HMAC do `session_token`;
  - o cookie cache JWE, que precisa corresponder a esse token;
  - a expiração.

  Por isso o proxy e a DAL sempre concordam. Antes, o proxy só verificava se o cookie existia e
  decifrava. Um token adulterado passava pelo proxy, era recusado pela DAL e gerava um loop entre
  login e dashboard. A página e **todas** as Server Actions protegidas também chamam
  `verifySession()`.

- **Não precisa configurar nada a mais no Better Auth.** A validade do token vem de
  `session.expiresIn` e `cookieCache.maxAge` (7 dias, em `services/auth/session-cookie-config.ts`),
  e os redirecionamentos são responsabilidade do app, não da biblioteca.
- **Limite de tentativas de login**: 3 a cada 10 s por IP (`services/auth/login-throttle.ts`).
  O login chama `auth.api.signInEmail` de dentro de uma Server Action, e o rate limit do Better
  Auth só age nas rotas HTTP dele (`/api/auth/*`), então a action aplica a mesma regra. O
  contador fica em memória, por instância: basta para a demo, e um deploy com várias instâncias
  usaria um armazenamento compartilhado.
- E-mail e senha do usuário demo passam pelas mesmas regras do formulário de login
  (`lib/credentials.ts`): uma senha que ninguém conseguiria digitar falha ao subir o servidor.
- Limites por não haver banco: só existe o usuário demo, e encerrar a sessão em outro dispositivo
  depende da expiração do cookie (o comportamento documentado do cookie cache).

## Filtros

- **URL como fonte de verdade** (`?from=2023-01-01&to=2023-03-31&industry=Hotels&state=TX&page=2`):
  links compartilháveis, botão voltar funciona e o servidor já renderiza filtrado.
- As alterações ficam num rascunho local até o botão "Aplicar" (um ponto nele indica mudanças
  ainda não aplicadas). O formulário vai para uma Server Action que valida com zod, grava o cookie
  `dashboard_filters` e redireciona. Também funciona sem JavaScript.
- Ao abrir `/dashboard` ou `/dashboard/transactions` sem filtros na URL, o proxy restaura os
  últimos filtros do cookie antes de renderizar, sem flash. É isso que mantém os filtros ao trocar
  de tela pela sidebar. Uma URL com `page` não é restaurada: os links da paginação já levam os
  próprios filtros. Aplicar ou limpar filtros recarrega a tela em que o formulário está.
- **Dinâmicos**: cada lista mostra só os valores ainda possíveis com os outros filtros, com
  contagem. Escolher "Hotels", por exemplo, reduz as contas às 12 do setor.
- Valores inválidos ou inexistentes na URL são ignorados. Datas invertidas são trocadas, e datas
  fora de 1900–2999 são descartadas.
- O formulário usa `noValidate`. O `min` e o `max` dos campos de data só guiam o calendário, e
  quem decide é o servidor, que também aceita um período fora dos dados (ele não seleciona nada).
  Sem isso, o navegador bloquearia Aplicar e Limpar em silêncio, porque os campos ficam no popover
  fechado.
- Antes de gravar o cookie, a action normaliza os filtros como a página faz: tira valores que não
  existem no dado e limites de data que vão além do primeiro ou do último dia com dados (eles
  selecionam o mesmo que nenhum limite). A URL e a chave de cache ficam canônicas.
- As dimensões (conta, setor, estado) vêm de uma única tabela, `FILTER_FIELDS`. Critérios,
  facetas, valores conhecidos e leitura da URL derivam dela.

## Internacionalização

- Rotas em `app/[lang]` (`/pt-BR/...` e `/en/...`), com `generateStaticParams` e `<html lang>`. O
  padrão é pt-BR.
- `/` redireciona para o idioma salvo no cookie `NEXT_LOCALE`, ou o do navegador, ou pt-BR (e de
  lá para o login).
- O seletor fica no cabeçalho das duas telas do dashboard. É um formulário com Server Action
  que mantém a página e os filtros atuais e valida o destino contra open redirect. O login não tem
  seletor: abre no idioma do cookie ou do navegador.
- Dicionários tipados (`satisfies Dictionary`): uma chave faltando quebra o `typecheck`, e um
  teste compara as árvores de chaves.
- Valores monetários e datas usam `Intl` no idioma ativo. A moeda é a do dado (BRL) e o fuso é
  `America/Sao_Paulo`.

## Estilos

- **styled-components 6** em todos os componentes, com o registry do App Router
  (`src/styles/style-provider.tsx`): as regras de cada requisição vão para o `<head>` no SSR e
  durante o streaming, sem flash de conteúdo sem estilo. Cada componente tem seus estilos em um
  arquivo `*.styles.ts` ao lado. Server Components só importam esses componentes e passam props
  serializáveis (atributos `data-*` e props transitórias com `$`).
- **Tokens globais** em `src/styles/tokens.ts`: a fonte única de cores, cores dos gráficos,
  espaçamentos, raios, tipografia, sombras, tamanhos, camadas e animações. O `createTheme` declara
  cada token como variável CSS (`--bix-colors-accent`) e devolve `theme.colors.accent` como
  `var(--bix-colors-accent, #123f2d)`. O mesmo valor funciona em CSS, em estilos inline, nos
  atributos SVG do Recharts e em Server Components, sem depender do `ThemeProvider`.
- **Breakpoints** ficam em `src/styles/media.ts` (`media.below("tablet")`), porque media queries
  não aceitam variáveis CSS. A duração da animação da sidebar vem do token `motion.sidebar`, usado
  pela transição em CSS e pelo código que adia o redesenho dos gráficos até ela terminar.
- **Estados por atributo** (`data-active`, `data-collapsed`, `data-pending`). A grade da visão
  geral posiciona cada card pelo `data-area`, o mesmo do skeleton, então nada pula ao carregar.

## Observações e decisões

- **Transações pendentes.** O dataset não tem status. A regra adotada é "data posterior ao
  momento atual". Como todas as transações vão de nov/2021 a nov/2023, **o card de pendentes
  mostra zero** e a tabela marca tudo como "Liquidada". A regra é uma `SettlementPolicy`
  isolada, testada com relógio fixo (com relógio no passado, aparecem pendentes) e trocável, por
  exemplo por uma data de corte. Receitas, despesas, saldo e gráficos consideram só transações
  liquidadas.
- **Jest em vez de Vitest.** O plano previa Vitest, mas na máquina de desenvolvimento o Windows
  (Controle de Aplicativo) bloqueia os binários nativos usados pelo Vitest 5 (Rolldown) e pelo
  Jest 30 (`unrs-resolver`). Foi adotado **Jest 29 com `next/jest`**: também é guia oficial do
  Next, usa o SWC do próprio Next e é a ferramenta citada no artigo de referência.
  Async Server Components não são testáveis em unidade (limitação documentada). As regras ficam
  nos services, que têm testes próprios.
- **Moeda única.** O dataset só tem `brl`. As somas assumem uma única moeda.
- **Valores em centavos inteiros** em todo o domínio. A divisão por 100 acontece só na
  formatação.
- **Dataset intacto.** O arquivo foi apenas movido para `data/`. O SHA-256
  `70b3bd8a612ed5e53ade3d5818c4473df339c837d36f551c4c97a9e6e040e8f9` é verificado em teste.

## Testes

```bash
npm test
```

São 227 testes em 48 suítes:

- cliente HTTP (modo demo sem rede, modo live com `fetch` falso, erros) e leitura do modo pela env;
- domínio (mapper, schema, política de liquidação) e repositório (validação, retry, TTL);
- filtros (codec, critérios, facetas);
- analytics (cards, séries, paginação, últimas transações);
- service com o dataset real via modo demo (totais conferidos com o arquivo bruto);
- utilitários (datas, fuso, moeda, formatação, redirect seguro, env, IP do cliente);
- auth (limite de tentativas de login);
- i18n (negociação, dicionários, plural);
- proxy (idioma, auth com tela inicial e token inválido, restauração de filtros nas duas telas) e checagem de sessão;
- Server Actions com dependências falsas;
- componentes (login, cards, filtros, últimas transações, tabela, paginação, sidebar, foco do
  menu no celular, seletor de idioma).

## Deploy na Vercel

1. Importe o repositório na Vercel (framework detectado: Next.js).
2. Configure as variáveis `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (a URL de produção, ex.
   `https://seu-app.vercel.app`), `DEMO_USER_EMAIL`, `DEMO_USER_PASSWORD` e `DEMO_MODE=true`
   (ou `API_BASE_URL`, quando houver API).
3. Faça o deploy. O `next.config.ts` inclui `data/transactions.json` no bundle das duas rotas do
   dashboard (`outputFileTracingIncludes`).

O CI (`.github/workflows/ci.yml`) roda lint, Prettier, typecheck, testes e build a cada push.

---

## English summary

Financial dashboard for the `transactions.json` dataset, built with Next.js 16 (App Router),
TypeScript and Recharts. Live demo: https://dogfolio-delta.vercel.app

- **Login** uses Better Auth with no database. A demo user is seeded in memory, and an encrypted
  (JWE) cookie session lasts 7 days and survives restarts. The proxy does an optimistic check and
  a Data Access Layer does the secure one.
- **Filters** cover dates, accounts, industries and states. They are global and faceted, live in
  the URL and are remembered in a cookie.
- **Cards** show income, expenses, pending and balance. A stacked bar chart shows volume by
  industry, and a line chart shows income, expenses and running balance. The dashboard lists the
  6 latest transactions, and a separate Transactions page has the full, paginated history.
- **Data source:** every data call goes through one HTTP utility (`src/lib/http-client.ts`). With
  `DEMO_MODE=true` it answers `GET /transactions` from `data/transactions.json`; otherwise it
  calls `API_BASE_URL` with `fetch`.
- **Next.js data cache:** `'use cache'` with `cacheLife`/`cacheTag` on every derived query, and
  Partial Prerendering for the static shell.
- **UI** is in English and Brazilian Portuguese (`/en`, `/pt-BR`), with typed dictionaries.
- **Architecture** applies SOLID: ports and adapters, a composition root, and strategy objects for
  filters, metrics, time buckets and settlement rules.

Run it with `npm ci`, then copy `.env.example` to `.env.local` (it ships with `DEMO_MODE=true`) and
set `BETTER_AUTH_SECRET`, then `npm run dev`. Demo login: `demo@bix.dev` / `demo12345`.

"Pending" means dated after now, so it is 0 for this dataset (all dates are in 2021–2023).
Styling uses styled-components 6 with global design tokens (`src/styles/tokens.ts`) exposed as
CSS variables, rendered on the server through the App Router registry. Jest 29 replaces
Vitest because the dev machine's application-control policy blocks the native binaries Vitest
needs.

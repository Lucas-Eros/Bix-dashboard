# Plano de desenvolvimento: Bix Dashboard (desafio técnico)

## Contexto

Desafio técnico: um dashboard financeiro em Next.js + TypeScript para analisar saldos, receitas, despesas, transações pendentes e histórico. Precisa ter login, filtros globais persistidos e gráficos. A fonte de dados é `transactions.json`, que já está em `C:\Users\accha\Documents\dev\Bix-dashboard` (repositório git ainda sem commits).

Prioridades do dono do projeto:

1. **SOLID acima de tudo**, seguindo a documentação atual do Next.js e o artigo _Mastering Next.js_ (PedalsUp).
2. **Implementação antes do estilo.** Nesta etapa o CSS é só estrutural (layout/grid). O visual e a responsividade fina ficam numa etapa separada, fora deste plano.
3. **Cache de dados do Next.js obrigatório.**
4. **Nomes em inglês**: arquivos, pastas, funções, variáveis, tipos, cookies e commits.
5. **Interface bilíngue**: o usuário alterna os textos entre inglês e português (pt-BR).

Decisões já tomadas:

- **Next.js na versão mais recente**: `create-next-app@latest` / `next@latest`. Hoje é a **16.4.6** (tag `latest`, 01/12/2026), com React 19.2. Não fixar versões antigas.
- **Sem styled-components**, por decisão do dono. Isso contraria o item "Faça a estilização com styled-components" do enunciado, então o README registra o desvio e o motivo. O CSS estrutural desta etapa usa **CSS Modules** (nativo, sem dependência, funciona em Server Components). A ferramenta definitiva de estilo fica para a etapa de estilo.
- **Pendente** = transação com `date` posterior ao instante atual (`now`). Com o dataset atual (nov/2021 → nov/2023), o card mostra 0. A regra fica numa política trocável e é testada com relógio fixo.
- **Login** com **Better Auth**, sem banco persistente.
- **Filtros**: a URL (searchParams) é a fonte de verdade, e um cookie guarda o último filtro.
- **Idioma**: segmento `[lang]` na URL (`/en/...`, `/pt-BR/...`), padrão `pt-BR`. A preferência fica salva em cookie. Os dicionários são tipados e não há biblioteca nova.
- **Extras**: testes unitários, CI no GitHub Actions e deploy na Vercel. Sem E2E.

### O que a inspeção do dataset mostrou

- 50.000 registros num array na raiz, sem duplicatas exatas e **sem** ordenação por data.
- `amount` é uma string com o valor inteiro em centavos (de 100 a 9099). `currency` é sempre `brl`. `transaction_type` é `deposit` ou `withdraw`.
- 103 contas, 10 indústrias e 26 estados (UFs dos EUA). **Cada conta pertence a exatamente uma indústria e um estado**, por isso filtros facetados fazem sentido.
- Período de 2021-11-10 a 2023-11-30. Saldo líquido total de R$ 937,36.

### Restrições das referências aplicadas no desenho

- **Next.js 16**:
  - `proxy.ts` substitui `middleware.ts`.
  - `cookies()`, `headers()`, `params` e `searchParams` são assíncronos.
  - `fetch` não é cacheado por padrão.
  - O cache usa `cacheComponents: true` com `'use cache'`, `cacheLife`, `cacheTag` e `revalidateTag`/`updateTag`.
  - Dados de requisição ficam dentro de `<Suspense>` (PPR).
  - Layouts não fazem checagem de auth. O proxy faz só a checagem otimista, e a checagem segura fica numa Data Access Layer (`verifySession` com `React.cache`).
  - Server Actions são endpoints públicos e precisam revalidar a sessão e a entrada.
  - `error.tsx` usa `retry()`.
  - `'use client'` vai só nas folhas interativas.
  - **i18n**: rotas em `app/[lang]`, root layout em `app/[lang]/layout.tsx` com `generateStaticParams` e `<html lang>`, `getDictionary` com `server-only`, `hasLocale` + `notFound()`, e detecção de idioma no proxy.
- **Artigo PedalsUp**:
  - TypeScript estrito.
  - Pastas `components/`, `lib/`, `services/`, `hooks/` e `styles/`.
  - Lógica de negócio fora das rotas, em services.
  - Tratamento de erros significativo.
  - Code splitting com `next/dynamic`.
  - Estado com hooks antes de bibliotecas.
  - ESLint + Prettier.
  - Testes com RTL e CI.
  - Segurança: validação de entrada, autenticação robusta e dependências em dia.

## Stack

| Item                | Escolha                                                                | Motivo                                                  |
| ------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------- |
| Framework           | Next.js **latest (16.4.6)**, App Router, `src/`, React 19.2, Turbopack | Requisito e pedido do dono                              |
| Linguagem           | TypeScript strict + `noUncheckedIndexedAccess`                         | Requisito e artigo                                      |
| Estilo (estrutural) | CSS Modules + `globals.css` com variáveis CSS                          | Nativo, zero runtime, compatível com Server Components  |
| Gráficos            | Recharts 3                                                             | Composável em React; barras empilhadas e linhas nativas |
| Auth                | better-auth 1.7 (`memoryAdapter` + cookie cache JWE)                   | Escolha do dono                                         |
| i18n                | Padrão dos docs: `[lang]` + dicionários TS tipados + `Intl`            | Zero dependência e tipagem que impede chave faltando    |
| Validação           | zod 4                                                                  | Padrão dos docs do Next para formulários e searchParams |
| Testes              | Vitest + Testing Library + jsdom                                       | Guia oficial do Next                                    |
| Qualidade           | ESLint (flat config, `eslint-config-next`) + Prettier                  | Artigo                                                  |
| Pacotes             | npm                                                                    | Universal para quem for avaliar                         |

## Arquitetura

### Estrutura de pastas (nomes em inglês, kebab-case)

```
Bix-dashboard/
├─ data/transactions.json                # original, byte a byte (checksum no README e em teste)
├─ docs/development-plan.md              # cópia deste plano
├─ src/
│  ├─ proxy.ts                           # cadeia de handlers: localeRouting → authGuard → restoreFilters
│  ├─ app/
│  │  ├─ [lang]/
│  │  │  ├─ layout.tsx                   # root layout: <html lang>, generateStaticParams, globals.css
│  │  │  ├─ page.tsx                     # Home pública (destino do botão Home)
│  │  │  ├─ login/page.tsx
│  │  │  ├─ dashboard/{layout,page,loading,error}.tsx   # layout = Sidebar exclusiva
│  │  │  └─ not-found.tsx
│  │  ├─ api/auth/[...all]/route.ts      # toNextJsHandler(auth), fora de [lang]
│  │  └─ global-error.tsx
│  ├─ actions/                           # Server Actions finas: auth-actions.ts, filter-actions.ts, locale-actions.ts
│  ├─ i18n/
│  │  ├─ locales.ts                      # LOCALES = ['pt-BR','en'], DEFAULT_LOCALE, hasLocale, localeSchema
│  │  ├─ dictionary.ts                   # tipo Dictionary (contrato único das chaves)
│  │  ├─ dictionaries/{en,pt-br}.ts      # cada um `satisfies Dictionary`
│  │  ├─ get-dictionary.ts               # server-only, import dinâmico por locale
│  │  ├─ negotiate-locale.ts             # cookie → Accept-Language → padrão (função pura)
│  │  └─ localized-path.ts               # withLocale / swapLocale / stripLocale
│  ├─ components/
│  │  ├─ ui/                             # button, card, field, multi-select, date-range, table, pagination, skeleton (+ .module.css)
│  │  ├─ layout/                         # sidebar, dashboard-shell, locale-switcher (client)
│  │  ├─ auth/                           # login-form (client, useActionState), logout-button (form + action)
│  │  └─ dashboard/                      # summary-cards, filters-bar (client), charts/* (client), transactions-table
│  ├─ hooks/                             # use-filters-form, use-debounced-callback
│  ├─ lib/                               # puro: money, format-currency, format-date, time-zone, query-string, safe-redirect, env
│  ├─ services/                          # regras de negócio e acesso a dados (server-only)
│  │  ├─ auth/                           # authenticator.ts, session-reader.ts, better-auth-adapter.ts, better-auth-config.ts, seed-demo-user.ts, session-dal.ts
│  │  ├─ transactions/                   # transaction.ts, raw-transaction-schema.ts, transaction-mapper.ts, transaction-reader.ts, json-transaction-repository.ts, in-memory-transaction-repository.ts, clock.ts, settlement-policy.ts
│  │  ├─ filters/                        # dashboard-filters.ts, search-params-codec.ts, filter-criteria.ts, facet-options.ts, filter-store.ts
│  │  ├─ analytics/                      # summary-metrics.ts, time-bucket.ts, chart-series.ts, transactions-page.ts
│  │  ├─ dashboard/                      # dashboard-service.ts (orquestra) + dashboard-queries.ts ('use cache')
│  │  └─ container.ts                    # composition root, a única peça que conhece implementações concretas
│  ├─ styles/                            # tokens.css (variáveis), layout.module.css
│  └─ types/                             # DTOs compartilhados com a UI (dashboard.ts)
└─ testes colocados: *.test.ts(x) ao lado do código
```

Convenções de nomes: arquivos em kebab-case; componentes React em PascalCase; funções e variáveis em camelCase; tipos e interfaces em PascalCase; constantes em UPPER_SNAKE_CASE; cookies e chaves de URL em inglês (`dashboard_filters`, `NEXT_LOCALE`, `from`, `to`, `account`, `industry`, `state`, `page`).

### SOLID, aplicado de forma concreta

| Princípio                      | Onde aparece                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **S** (uma razão para mudar)   | `rawTransactionSchema` valida o JSON. `mapRawTransaction` converte o registro cru para o domínio. `JsonTransactionRepository` só lê. Cada critério de filtro decide uma dimensão e cada métrica calcula um número. Formatadores só formatam. Dicionários só guardam textos. Server Actions só orquestram e devolvem **códigos** de erro, nunca textos. Componentes só renderizam DTOs. `dashboard-queries.ts` concentra o cache e `dashboard-service.ts` concentra as regras. |
| **O** (aberto a extensão)      | Filtros são uma lista de `FilterCriterion` (`dateRange`, `accounts`, `industries`, `states`). Os cards vêm de `SummaryMetric[]`. A granularidade dos gráficos é uma `TimeBucketStrategy`. A pendência é uma `SettlementPolicy`. O proxy é uma cadeia de `ProxyHandler`. Um idioma novo é um dicionário mais uma entrada em `LOCALES`, sem tocar em componentes.                                                                                                               |
| **L** (substituição)           | `TransactionReader` (`Json…` e `InMemory…`), `Clock` (`SystemClock` e `FixedClock`), `FilterStore` (`CookieFilterStore` e fake) e `Authenticator`/`SessionReader` (adapter Better Auth e fakes) são intercambiáveis.                                                                                                                                                                                                                                                          |
| **I** (interfaces pequenas)    | `TransactionReader.findAll`, `Clock.now`, `SettlementPolicy.isPending(tx, now)`, `Authenticator.signIn/signOut`, `SessionReader.getSession`, `FilterStore.load/save/clear`. Cada componente recebe só a fatia do dicionário de que precisa (`dictionary.filters`, `dictionary.summary`…).                                                                                                                                                                                     |
| **D** (depender de abstrações) | Services recebem portas por parâmetro (factory functions). `container.ts` (`import 'server-only'`) monta as implementações. Nenhum componente importa `better-auth`. A UI depende do tipo `Dictionary`, não de uma biblioteca de i18n.                                                                                                                                                                                                                                        |

Sem excesso: funções onde uma função basta e portas só onde existe substituição real (testes, troca de política, troca da biblioteca de auth).

### Internacionalização (en ↔ pt-BR)

- **Rotas**: tudo sob `app/[lang]`. O root layout declara `generateStaticParams() → [{ lang: 'pt-BR' }, { lang: 'en' }]` e `<html lang={lang}>`. As páginas validam com `hasLocale(lang)` e chamam `notFound()` se o idioma não existir.
- **Dicionários**: `Dictionary` é o contrato. `en.ts` e `pt-br.ts` usam `satisfies Dictionary`, então uma chave faltando quebra o `typecheck`. `getDictionary(locale)` (`server-only`) importa só o idioma pedido.
- **Server Components** recebem o dicionário por parâmetro. **Client Components** recebem por props só a fatia de que precisam (serializável). Sem Context.
- **Detecção** (handler `localeRouting`, primeiro do proxy): se o caminho não tem idioma, redireciona para o do cookie `NEXT_LOCALE`. Sem cookie, usa o que casar com `Accept-Language`, e por último `pt-BR`. A negociação é uma função pura `negotiateLocale` (2 idiomas não justificam `negotiator` + `@formatjs/intl-localematcher`).
- **Alternância**: `LocaleSwitcher` (client, na sidebar e no topo da Home e do login) é um `<form>` que chama a Server Action `changeLocale`. A action faz três coisas:
  1. valida o idioma com `localeSchema`;
  2. valida o destino com `safeRedirect`, aceitando só caminho relativo do próprio site, contra open redirect;
  3. grava o cookie `NEXT_LOCALE` e redireciona para o mesmo caminho e query no novo idioma.

  Filtros, página da tabela e sessão continuam iguais.

- **Formatação**: `formatCurrency(cents, currency, locale)` e `formatDate(ms, locale)` via `Intl`, com fuso fixo `America/Sao_Paulo`. A moeda continua BRL (dado), e só o formato muda.
- **Erros**: actions devolvem códigos (`invalid_credentials`, `invalid_input`…), e a UI traduz pelo dicionário.
- **Dados não são traduzidos**: contas, indústrias e estados aparecem como no dataset. Tipo (receita/despesa) e status (pendente/liquidada) são rótulos de UI e são traduzidos.
- **Cache**: os DTOs das consultas não dependem de idioma (centavos, timestamps, chaves ISO). O cache de dados é compartilhado entre idiomas e só a renderização muda. O shell estático é pré-renderizado para cada idioma.

### Cache de dados do Next.js (obrigatório)

`next.config.ts`:

- `cacheComponents: true` e `partialPrefetching: true`.
- Perfil customizado `cacheLife: { dataset: { stale, revalidate, expire } }`.
- `outputFileTracingIncludes` para `data/transactions.json`.

| Camada                 | O que é cacheado                                                                                                                           | Como                                                                                                                                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dataset                | Leitura e normalização do JSON (`loadTransactions`)                                                                                        | `'use cache'` + `cacheLife('max')` + `cacheTag('transactions')`                                                                                                                                          |
| Metadados estáticos    | Limites do período e opções sem filtro (`getDatasetBounds`, `getAllFilterOptions`)                                                         | `'use cache'` + `cacheLife('max')` + `cacheTag('transactions')`. Entram no **shell estático** (PPR) de cada idioma.                                                                                      |
| Consultas do dashboard | `getDashboardSummary(filters, now)`, `getChartSeries(filters, now)`, `getTransactionsPage(filters, page, now)`, `getFacetOptions(filters)` | `'use cache'` + perfil `dataset` + `cacheTag('transactions')`. A chave vem dos argumentos serializáveis. `now` é arredondado ao minuto para a política de pendência não zerar o cache a cada requisição. |
| Sessão por requisição  | `verifySession`, `getCurrentUser`                                                                                                          | `React.cache` (memoização na renderização, como a DAL dos docs)                                                                                                                                          |
| Navegação              | Prefetch de rotas e do shell                                                                                                               | `<Link>` + `partialPrefetching`                                                                                                                                                                          |

Regras:

- Nenhuma função com `'use cache'` chama `cookies()`, `headers()` ou `searchParams`. A página lê esses valores fora e passa como argumento.
- `invalidateTransactionsCache()` (Server Action protegida) chama `updateTag('transactions')`. Ela documenta o caminho de invalidação caso o dataset seja trocado. Não haverá botão na UI.
- Na verificação, conferir com `NEXT_PRIVATE_DEBUG_CACHE=1` (hits e misses no log) e na saída do `next build` (rota do dashboard parcialmente pré-renderizada).
- Se a medição mostrar que desserializar as 50 mil linhas do cache do dataset custa mais que relê-las, manter o cache só nas consultas e no shell, com memo de módulo no repositório, e registrar a medição no README.

### Fluxo de dados

```
/{lang}/dashboard?from&to&account&industry&state&page
 └─ [lang]/dashboard/page.tsx (Server Component); cada seção em <Suspense>
     ├─ hasLocale(lang) || notFound();  dictionary = await getDictionary(lang)
     ├─ verifySession()                   → DAL; redireciona para /{lang}/login sem sessão
     ├─ parseFilters(await searchParams)  → zod; valores inválidos são descartados
     ├─ await connection(); now = floorToMinute(clock.now())
     └─ Promise.all([...queries com 'use cache'...]) → DTOs sem idioma
          → Server Components (cards, tabela) e Client Components (filtros, gráficos), com locale e fatia do dicionário
```

O layout do dashboard não lê cookies nem sessão, para não bloquear o shell estático. Se dados do usuário forem exibidos, ficam num componente dentro de `<Suspense>`.

### Filtros (globais, dinâmicos, persistidos)

- **Dimensões**: período (`from`/`to`, `yyyy-mm-dd`), contas, indústrias e estados (multisseleção), mais o `page` da tabela.
- **Dinâmicos**: as opções de cada dimensão vêm das transações filtradas pelas _outras_ dimensões (facetas), com contagem.
- **Aplicação**: `FiltersBar` (client) chama a Server Action `applyFilters`, que faz `verifySession` → zod (filtros e idioma) → `filterStore.save` (cookie httpOnly `dashboard_filters`) → `redirect('/{lang}/dashboard?…')`. É uma ida ao servidor e funciona sem JS. Multisseleção e datas são enviadas com debounce. `clearFilters` limpa o cookie e redireciona.
- **Restauração**: o handler `restoreFilters` do proxy age só em **GET** `/{lang}/dashboard` sem filtros na URL e com o cookie presente. Ele redireciona para a URL com a query do cookie. POST passa direto para não quebrar Server Actions. O conteúdo do cookie é revalidado pelo codec.

### Autenticação (Better Auth sem banco)

- `betterAuth({ database: memoryAdapter(db), emailAndPassword: { enabled: true, disableSignUp: true }, session: { expiresIn: 7d, cookieCache: { enabled: true, strategy: 'jwe', maxAge: 7d } }, plugins: [nextCookies()] })`.
- **Usuário demo** semeado no adapter de memória de forma idempotente a partir de `DEMO_USER_EMAIL` e `DEMO_USER_PASSWORD`, com o hash do helper de `better-auth/crypto`.
- A sessão é validada pelo cookie JWE assinado com `BETTER_AUTH_SECRET`. Assim, instâncias serverless não precisam compartilhar memória: cada uma semeia o mesmo usuário.
- `login` (Server Action + `useActionState`): zod → `authenticator.signIn` → `redirect('/{lang}/dashboard')`. Erros voltam como código, sem revelar se o e-mail existe.
- `logout` (form + Server Action): `signOut` → `redirect('/{lang}/login')`.
- Proxy `authGuard` faz a checagem otimista com `getSessionCookie`:
  - `/{lang}/dashboard/**` sem cookie → `/{lang}/login`;
  - `/{lang}/login` com cookie → `/{lang}/dashboard`.
- A checagem segura é o `verifySession()` na página e em **toda** Server Action protegida.
- A sessão persiste por 7 dias via cookie.

### Proxy

- A cadeia é `localeRouting → authGuard → restoreFilters`. Cada handler devolve uma resposta, o que encerra a cadeia, ou `undefined`, o que passa para o próximo.
- Matcher: `'/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'`.

## Fases e tarefas

Toda fase termina com `npm run lint && npm run typecheck && npm test -- --run && npm run build` verdes. Cada fase que cria UI adiciona as chaves nos **dois** dicionários. Commits só quando o dono pedir, sem trailer `Co-Authored-By`.

### Fase 0: Fundação

1. Rodar `npx create-next-app@latest` no diretório atual (TS, App Router, `src/`, ESLint, Turbopack, sem Tailwind), preservando `.git` e o JSON. Conferir que `next` está em 16.4.6 (ou na `latest` vigente).
2. Mover `transactions.json` para `data/` sem alterar o conteúdo. Registrar o SHA-256 e criar um teste que confere o checksum.
3. Configurar TS strict e o alias `@/*`, Prettier + `eslint-config-prettier`, e os scripts `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:coverage` e `format`.
4. Configurar o Vitest: `vitest.config.mts` com `vite-tsconfig-paths`, `@vitejs/plugin-react`, jsdom e setup com `@testing-library/jest-dom`. Mock de `next/cache` no setup e um teste de fumaça.
5. Escrever o `next.config.ts` completo (cache, perfil `dataset`, file tracing).
6. Criar `lib/env.ts` com validação zod das variáveis de servidor (`server-only`) e o `.env.example` com `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `DEMO_USER_EMAIL` e `DEMO_USER_PASSWORD`.
7. Criar `globals.css` com tokens mínimos, o esqueleto de pastas e copiar este plano para `docs/development-plan.md`.

### Fase 1: Internacionalização e rotas base

1. `i18n/locales.ts`, `dictionary.ts`, `dictionaries/{en,pt-br}.ts` (chaves iniciais: comuns, Home, navegação) e `get-dictionary.ts`.
2. `negotiate-locale.ts`, `localized-path.ts` e `lib/safe-redirect.ts`.
3. `app/[lang]/layout.tsx` (com `generateStaticParams` e `<html lang>`), `[lang]/page.tsx` (Home), `[lang]/not-found.tsx` e `global-error.tsx`.
4. `proxy.ts` com a infraestrutura da cadeia (`ProxyHandler`, `runProxyChain`) e o handler `localeRouting`.
5. `actions/locale-actions.ts` (`changeLocale`) e `LocaleSwitcher`.
6. `lib/format-currency.ts` e `lib/format-date.ts` dependentes de `locale`.
7. Testes:
   - paridade de chaves entre os dicionários (além do tipo, um teste em runtime que compara as árvores);
   - `negotiateLocale` (cookie, `Accept-Language` com pesos, fallback);
   - `localizedPath` (troca preservando query);
   - `safeRedirect` (rejeita `//evil.com`, `https://…`, `javascript:`);
   - `localeRouting` (redireciona e passa adiante);
   - `changeLocale`;
   - formatadores nos dois idiomas.

### Fase 2: Autenticação (spike primeiro, porque é o maior risco)

1. **Spike** de 30–60 min: Better Auth com `memoryAdapter`, usuário semeado e cookie cache JWE. Confirmar três pontos:
   - `signInEmail` funciona via Server Action com `nextCookies`;
   - `getSession` valida pelo cookie após reiniciar o servidor;
   - `signOut` limpa os cookies.

   Se o reinício derrubar a sessão, ajustar `cookieCache.maxAge`/`refreshCache` ou validar pelo `getCookieCache`. O resultado vai para o README.

2. Em `services/auth`: portas `Authenticator` e `SessionReader`, `createBetterAuthAdapter`, a config, `seedDemoUser` e `session-dal.ts` (`verifySession(locale)`, `getCurrentUser`).
3. `actions/auth-actions.ts`: `login` e `logout`, com `loginSchema` (zod) e códigos de erro.
4. `app/api/auth/[...all]/route.ts`.
5. `[lang]/login/page.tsx` + `LoginForm` (pending e erro traduzido) + chaves `auth.*` nos dicionários.
6. Handler `authGuard` na cadeia do proxy.
7. Testes:
   - `loginSchema`;
   - `login` com `Authenticator` fake (sucesso, credenciais inválidas, entrada inválida);
   - `LoginForm` nos dois idiomas;
   - `authGuard` com `NextRequest` simulado.

### Fase 3: Domínio de transações

1. `Transaction`: `id`, `occurredAt` (ms), `amountCents`, `type`, `currency`, `account`, `industry`, `state`, `dayKey`, `monthKey`.
2. `rawTransactionSchema` (zod) e `mapRawTransaction` (`"5565"` → `5565` centavos; chaves de dia e mês no fuso `America/Sao_Paulo`).
3. Portas `TransactionReader` e `Clock`. Implementações `JsonTransactionRepository` (`fs`, `server-only`), `InMemoryTransactionRepository`, `SystemClock` e `FixedClock`.
4. `SettlementPolicy` + `FutureDatedSettlementPolicy` (`occurredAt > now`).
5. `lib/money.ts` (soma em centavos).
6. Testes: bordas do mapper, schema rejeitando registro inválido, política com `FixedClock`, `money`.

### Fase 4: Filtros

1. `DashboardFilters` com schema zod e defaults (o período padrão é o limite do dataset).
2. `search-params-codec.ts`: `parseFilters` ↔ `serializeFilters`. Chaves repetidas viram array e valores fora do domínio são descartados.
3. `FilterCriterion` com um critério por dimensão e `applyFilters(transactions, filters, criteria)`.
4. `buildFacetOptions`: opções por dimensão, excluindo o próprio critério, com contagem.
5. Porta `FilterStore` + `CookieFilterStore` (httpOnly, `sameSite: 'lax'`, 30 dias).
6. `actions/filter-actions.ts`: `applyFilters` e `clearFilters`, ambas com `verifySession`.
7. Handler `restoreFilters` na cadeia do proxy.
8. Testes:
   - ida e volta do codec;
   - entradas inválidas ou maliciosas;
   - cada critério e a composição deles;
   - facetas (escolher uma indústria reduz as contas);
   - `restoreFilters` em GET e POST, com e sem cookie, nos dois idiomas.

### Fase 5: Analytics e cache de dados

1. `summary-metrics.ts` com `SummaryMetric[]`:
   - Receitas = depósitos liquidados;
   - Despesas = saques liquidados;
   - Pendentes = quantidade e valor líquido;
   - Saldo total = receitas − despesas.

   Cada métrica expõe um `id`, e o rótulo vem do dicionário.

2. `time-bucket.ts`: `TimeBucketStrategy` (dia se o período tiver até 62 dias, senão mês) e preenchimento de buckets vazios.
3. `chart-series.ts`:
   - **barras empilhadas**: volume por período, empilhado por indústria;
   - **linhas**: receitas, despesas e saldo acumulado.
4. `transactions-page.ts`: ordem por data decrescente, 25 por página, status (`pending`/`settled`) vindo da política.
5. `dashboard-service.ts` (factory com as portas injetadas): repositório → filtros → analytics → DTOs sem idioma (`types/dashboard.ts`).
6. `dashboard-queries.ts`: as funções com `'use cache'`, `cacheLife` e `cacheTag('transactions')` da tabela de cache, mais a action `invalidateTransactionsCache` com `updateTag`.
7. Testes do service e de cada módulo de analytics com `InMemoryTransactionRepository` + `FixedClock`: somas exatas em centavos, buckets, empilhamento, paginação e pendentes > 0 com o relógio no passado. As queries com cache são finas e são verificadas no build e nos logs de cache.

### Fase 6: Dashboard funcional (estrutura, sem polimento visual)

1. `[lang]/dashboard/layout.tsx`: `DashboardShell` + `Sidebar` (Server Component). A sidebar tem **Home** (`/{lang}`), **Logout** (form + action) e o **LocaleSwitcher**. Só o realce do link ativo é uma folha client (`usePathname`).
2. `[lang]/dashboard/page.tsx`: seções independentes, cada uma em `<Suspense>` com skeleton, recebendo a promise de `searchParams` e a fatia do dicionário.
3. Componentes:
   - Server: `SummaryCards`, `TransactionsTable` e `Pagination` (links que preservam os filtros e o idioma);
   - Client: `FiltersBar` (multisseleção, datas, limpar, debounce, `useTransition`), `StackedBarChart` e `LineChart` (Recharts via `next/dynamic`; eixos e tooltips formatados pelo `locale`).
4. `loading.tsx`, `error.tsx` (com `retry()`; os textos chegam por props do layout, já que o boundary é client).
5. Responsividade estrutural mínima com CSS Modules: o grid empilha em telas estreitas e a sidebar recolhe. O acabamento fica para a etapa de estilo.
6. Testes de componente, nos dois idiomas: `SummaryCards`, `FiltersBar`, `TransactionsTable`, `Sidebar` e `LocaleSwitcher` (envia caminho e query atuais).

### Fase 7: Entrega

1. README **bilíngue** (pt-BR com resumo em inglês) com:
   - visão geral;
   - requisitos (Node ≥ 20.9; o CI usa Node 24 LTS);
   - instalação (`npm ci`, `.env.local` a partir do `.env.example`, secret com `openssl rand -base64 32`);
   - credenciais demo e scripts;
   - arquitetura e mapa SOLID;
   - estratégia de cache e de i18n;
   - decisões: pendente e por que o card fica 0, Better Auth sem banco, URL + cookie, desvio do styled-components, fuso;
   - checksum do dataset e link do deploy.
2. `.github/workflows/ci.yml`: Node 24, `npm ci` → lint → typecheck → test → build, com secret fictício no env do job.
3. Deploy na Vercel: o dono conecta o repositório e configura as variáveis de ambiente na conta dele. Depois, verificar o roteiro completo na URL publicada.

## Verificação

- **Por fase**: `npm run lint`, `npm run typecheck`, `npm test -- --run` (cobertura de `services/`, `lib/` e `i18n/`) e `npm run build`. O build precisa passar com `cacheComponents`, sem erro de dados de requisição fora de `<Suspense>`.
- **Cache**: no `next build`, `/[lang]/dashboard` aparece parcialmente pré-renderizada para `en` e `pt-BR`. Com `NEXT_PRIVATE_DEBUG_CACHE=1 npm start`, a primeira consulta de um filtro registra miss e a repetição registra hit, inclusive depois de trocar o idioma. O dataset é lido do disco uma única vez.
- **Ponta a ponta manual** (`npm run dev` e depois `npm run build && npm start`):
  1. `/` redireciona para `/pt-BR` (ou `/en` com navegador em inglês). `/dashboard` sem sessão leva a `/{lang}/login`. Uma credencial errada mostra erro no idioma atual e a credencial demo entra.
  2. Cards, gráficos e tabela mudam juntos com cada filtro, e as opções se ajustam (facetas).
  3. Recarregar mantém o filtro. Abrir o dashboard sem query restaura do cookie. "Limpar" volta ao padrão.
  4. Trocar o idioma muda todos os rótulos, os números e as datas, mantendo filtros, página e sessão. `<html lang>` acompanha. A preferência sobrevive a uma nova visita a `/`.
  5. A sessão sobrevive a fechar o navegador e a reiniciar o servidor.
  6. Logout volta ao login e bloqueia o dashboard de novo. Home leva a `/{lang}`.
  7. Uma URL com parâmetros ou idioma inválidos não quebra: filtros inválidos são ignorados e um idioma desconhecido dá 404.
- **CI** verde no GitHub. Na **Vercel**, repetir o roteiro acima na URL publicada.

## Desvios registrados durante a execução

- **Testes: Jest 29 + `next/jest` no lugar do Vitest.** A política de Controle de Aplicativo do Windows da máquina de desenvolvimento bloqueia binários nativos não assinados: o Rolldown, usado pelo Vitest 5, e o `unrs-resolver`, usado pelo Jest 30. O Jest 29 usa um resolver em JS puro e o SWC do próprio Next, que não é bloqueado. Também é guia oficial do Next e é a ferramenta citada no artigo. Os testes de componente usam o docblock `@jest-environment jsdom`.
- **Dataset bruto fora do `'use cache'`.** A medição prevista no plano foi feita: o dataset normalizado tem ~10 MB serializado e ~65–80 ms por ida e volta, contra ~0 ms do memo em módulo. O cache de dados do Next fica nas consultas derivadas e nos metadados estáticos; o repositório mantém o memo em módulo.
- **Horário de referência com `io()`** (de `next/cache`) em vez de `connection()`, conforme a recomendação atual dos docs para Cache Components.
- **Textos do `error.tsx`.** Boundaries de erro só recebem `error` e `retry`, então os textos vêm da fatia `common` dos dicionários, escolhida pelo `[lang]` via `useParams`.
- **`not-found` localizado** via `next/root-params` (`lang()`), com uma rota `[lang]/[...unmatched]` que chama `notFound()`.
- **Plural com forma `zero` opcional.** O CLDR trata 0 como singular em pt-BR ("0 transação"); os dicionários definem "Nenhuma transação" / "No transactions".

## Mudanças pedidas depois da entrega

- **Tela de transações separada.** O histórico completo saiu do dashboard e foi para `/[lang]/dashboard/transactions`, com filtros e paginação pela URL. O dashboard mostra só as 6 últimas transações dos filtros aplicados, com link "Ver todas" que mantém os filtros. As telas ficam em `lib/dashboard-views.ts`. O formulário de filtros envia a tela de origem (`view`, validada contra a lista conhecida), e a action redireciona para ela. O proxy restaura os filtros do cookie nas duas telas, e é isso que os mantém ao navegar pela sidebar.
- **Cliente HTTP com modo demo.** Toda leitura de dados passa por `lib/http-client.ts`. Com `DEMO_MODE=true`, cada caminho da API é respondido por um arquivo local (`/transactions` → `data/transactions.json`). Sem isso, é feito um `fetch` real para `API_BASE_URL`. O repositório JSON foi substituído por `api-transaction-repository.ts`, que chama `getJson("/transactions")` e valida com o mesmo schema nos dois modos. Por isso o memo deixou de ser permanente e passou a durar 5 minutos (a janela `stale` do perfil `dataset`). Os limites de datas também passaram de `cacheLife('max')` para `cacheLife('dataset')`, porque a API pode mudar.
- **Login como tela inicial e checagem de sessão unificada.** `/{lang}` abre o login, ou o dashboard se a sessão for válida, e a página pública de Home foi removida. O item "Início" da sidebar aponta para o dashboard. O proxy deixou de usar `getSessionCookie` + `getCookieCache` e passou a chamar o `getSession` do Better Auth pela porta `SessionReader`, a mesma usada pela DAL. A checagem antiga não verificava a assinatura HMAC do `session_token` nem se ele correspondia ao token do cookie cache. Um token adulterado passava pelo proxy, era recusado pela DAL e gerava loop entre login e dashboard (reproduzido com `curl` antes da correção). Com o cookie cache, a checagem continua lendo só cookies, como os docs pedem para o proxy.

# Portfólio — Danilo Fernando - Engenheiro de Software Senior

Portfólio pessoal construído como SSG (Static Site Generation) em **Nuxt 3 + TypeScript + Tailwind**, com arquitetura limpa (Clean Architecture) e suporte a **i18n (pt-BR / en)**. Ele foi desenhado para funcionar hoje com dados estáticos e amanhã consumir uma API (CMS headless, Spring Boot ou Laravel) **sem tocar em uma linha da camada de apresentação**.

## Destaques

- **Nuxt 3** com `nitro.preset = 'static'` → gera HTML puro em `.output/public/` via `npm run generate`.
- **i18n** via `@nuxtjs/i18n` (`pt-BR` como default, `en` em `/en/...`).
- **Clean Architecture** em `core/` — domínio, aplicação, infraestrutura isolados.
- **Dependency Injection** via plugin Nuxt (composition root em `core/application/container.ts`).
- **Repositórios plugáveis** — estáticos in-memory para dev offline, ou **GraphQL** contra o CMS próprio (ativar com `NUXT_PUBLIC_USE_HTTP_REPOSITORIES=true`).
- **Vitest** para testes unitários do domínio e da infraestrutura.
- **ESLint + Prettier** (`eslint.config.js`, `.prettierrc`).
- **Acessibilidade** — skip-link, `aria-label` nos botões de ícone, tokens de tema com contraste consciente.
- **SEO** — `useHead` com título, descrição, Open Graph e canonical por rota.

## Rotas

| Rota                     | Descrição                                        |
| ------------------------ | ------------------------------------------------ |
| `/`                      | Home (todas as seções)                           |
| `/projetos`              | Lista de case studies                            |
| `/projetos/[slug]`       | Detalhe do projeto                               |
| `/artigos`               | Lista de artigos                                 |
| `/artigos/[slug]`        | Detalhe do artigo                                |
| `/busca?q=...`           | Busca em artigos (debounced, query string)       |
| `/contato`               | Contato                                          |
| `/en/...`                | Todas as rotas acima, em inglês                  |

## Scripts

```bash
npm install
npm run dev        # Dev server Nuxt em http://localhost:3000
npm run generate   # Gera o site estático em .output/public/
npm run preview    # Serve o build localmente
npm run lint       # ESLint + typecheck
npm run test       # Vitest
npm run test:watch
```

## Consumindo o CMS (GraphQL)

O CMS próprio (`github.com/danilobossanova/cms`) expõe uma API GraphQL pública
em `POST /graphql` com queries como `paginaInicial(idioma)`, `artigos(...)`,
`artigoPorSlug`, `projetos(...)`, `projetoPorSlug` e `configuracaoSite(idioma)`.

Para ativá-lo no portfolio:

1. Setar no `.env`:

    ```env
    NUXT_PUBLIC_USE_HTTP_REPOSITORIES=true
    NUXT_PUBLIC_API_BASE_URL=https://cms.danilofernando.dev
    # (dev local do CMS: http://localhost:8080)
    NUXT_PUBLIC_AUTHOR_NAME="Danilo Fernando"
    ```

2. O `plugins/container.ts` instancia `HttpArticleRepository` /
   `HttpProjectRepository` / `HttpSiteContentRepository` — adapters GraphQL
   que convertem o shape do CMS (em português) para as entidades do domínio
   (em inglês). **Nenhum componente Vue precisa mudar.**

3. A conversão DTO→domínio vive em `core/infrastructure/graphql/mappers.ts`;
   queries em `queries.ts`; cliente `fetch` leve em `client.ts`. Se o schema
   do CMS evoluir, ajuste estes arquivos.

**CORS:** o CMS restringe origens aceitas via `APP_CORS_ORIGENS_PERMITIDAS`.
Certifique-se de incluir a origem deste site (ex.: `https://danilofernando.dev`
e `http://localhost:3000` para dev) no `.env` do CMS.

## Estrutura

```
portfolio/
├── core/                         # Clean Architecture
│   ├── domain/                   # Entidades + interfaces (sem framework)
│   ├── application/              # Use cases + composition root
│   └── infrastructure/           # Repositórios estáticos + HTTP + seeds
├── components/
│   ├── common/                   # Navbar, Footer, Cards, SearchBar...
│   └── sections/                 # Seções da home
├── composables/                  # Wrappers Vue/Nuxt sobre os use cases
├── pages/                        # Rotas (home, projetos, artigos, busca, contato)
├── layouts/default.vue
├── plugins/container.ts          # DI do container
├── i18n/locales/{pt-BR,en}.json
├── assets/css/main.css           # Tailwind + design tokens
├── tests/unit/                   # Vitest
├── nuxt.config.ts
├── tailwind.config.ts
└── eslint.config.js
```

## Licença

MIT — este é um portfólio pessoal.

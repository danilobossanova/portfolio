// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
  compatibilityDate: '2025-04-14',
  devtools: { enabled: true },
  srcDir: '.',

  alias: {
    '@core': fileURLToPath(new URL('./core', import.meta.url)),
  },

  // SSG — gera HTML estático em `.output/public/`
  ssr: true,
  /**
   * `preset: 'static'` precisa ficar: o Cloudflare Pages roda `npm run
   * build`, e sem ele o `nuxt build` gera um build de servidor em vez do
   * estático -- foi o que derrubou o deploy quando tentei remover a chave.
   *
   * O `@ts-expect-error` existe porque o `nuxt` 3.21 passou a trazer o
   * `@nuxt/cli` 4.x, que depende de `@nuxt/schema` ^4. O npm hasteia essa
   * cópia para a raiz do `node_modules` enquanto o runtime carrega a 3.21
   * aninhada em `nuxt/`, e a tsconfig gerada aponta para a da raiz. Ou
   * seja: o type-check lê o schema do Nuxt 4 e reprova config legítima de
   * Nuxt 3. Tentei redirecionar o path pela `typescript.tsConfig`; o Nuxt
   * sobrescreve `paths` depois do merge e não pegou.
   *
   * Quando as duas versões convergirem, o próprio `@ts-expect-error` avisa:
   * sem erro para suprimir, ele vira erro e a linha sai daqui.
   */
  nitro: {
    // @ts-expect-error schema do Nuxt 4 resolvido por engano; ver acima
    preset: 'static',
    prerender: {
      crawlLinks: true,
      routes: ['/', '/projetos', '/artigos', '/busca', '/contato'],
    },
  },

  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/i18n',
    '@vueuse/nuxt',
    '@nuxt/fonts',
    '@nuxtjs/color-mode',
  ],

  colorMode: {
    preference: 'system',
    fallback: 'light',
    classSuffix: '',
    storageKey: 'theme',
  },

  fonts: {
    families: [
      // Jost drives both `font-display` and `font-headline`.
      { name: 'Jost', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'Open Sans', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'JetBrains Mono', provider: 'google', weights: [400, 500, 600] },
    ],
    defaults: {
      weights: [400],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
    },
  },

  css: ['~/assets/css/main.css'],

  typescript: {
    strict: true,
    typeCheck: false,
  },

  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      title: 'Portfólio — Engenheiro de Software Senior',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Portfólio do Engenheiro de Software Senior — arquitetura, sistemas distribuídos, APIs e integrações confiáveis.',
        },
        { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#121118', media: '(prefers-color-scheme: dark)' },
        // Open Graph
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'Portfólio — Engenheiro de Software Senior' },
        {
          property: 'og:description',
          content: 'Arquitetura limpa, integrações confiáveis e software construído para durar.',
        },
        // Twitter
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },

  i18n: {
    strategy: 'prefix_except_default',
    defaultLocale: 'pt-BR',
    locales: [
      { code: 'pt-BR', language: 'pt-BR', name: 'Português', file: 'pt-BR.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
    /*
     * `langDir` is relative to `restructureDir` (default 'i18n/').
     *
     * Não há `lazy` aqui: a v10 removeu a opção porque o carregamento
     * sob demanda passou a ser o comportamento único quando os locales
     * declaram `file`. Reintroduzi-la quebra o type-check.
     */
    langDir: 'locales',
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_redirected',
      redirectOn: 'root',
      alwaysRedirect: false,
      fallbackLocale: 'pt-BR',
    },
  },

  runtimeConfig: {
    public: {
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL || '',
      useHttpRepositories: process.env.NUXT_PUBLIC_USE_HTTP_REPOSITORIES === 'true',
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000',
      // Nome completo exibido em Article.author (o CMS nao modela autoria).
      authorName: process.env.NUXT_PUBLIC_AUTHOR_NAME || 'Danilo Fernando',
    },
  },

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
    viewer: false,
  },
})

/**
 * Minimal GraphQL client over `fetch` — no Apollo/urql dependency.
 *
 * The CMS (Spring for GraphQL) accepts `POST /graphql` with a JSON body
 * `{ query, variables }`. Errors come back as `{ errors: [{ message }] }`
 * per the spec; we surface the first one.
 *
 * Designed to run in both the Nuxt prerender context (server-side during
 * `npm run generate`) and the browser, so it relies only on the global
 * `fetch` available in Node 18+ / modern browsers.
 */

export interface GraphQlClientOptions {
  /** Base URL of the CMS (e.g., `https://cms.danilofernando.dev`). */
  readonly baseUrl: string
  /** Extra headers merged on every request (e.g. trace IDs). */
  readonly headers?: Readonly<Record<string, string>>
  /** Optional abort signal to cancel the request. */
  readonly signal?: AbortSignal
  /**
   * Janela de deduplicação em milissegundos. `0` desliga o cache.
   * Default: {@link TTL_CACHE_PADRAO_MS}.
   */
  readonly cacheTtlMs?: number
}

export interface GraphQlError {
  readonly message: string
  readonly path?: readonly (string | number)[]
  readonly extensions?: Readonly<Record<string, unknown>>
}

export class GraphQlHttpError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly errors?: readonly GraphQlError[],
  ) {
    super(message)
    this.name = 'GraphQlHttpError'
  }
}

/**
 * Janela padrão de deduplicação.
 *
 * O site é SSG: o `generate` renderiza ~50 rotas em poucos segundos, e a
 * navbar e o rodapé pedem o perfil do site em toda página. Sem dedupe, um
 * build fazia 26 consultas idênticas de `configuracaoSite` em pt-BR e 24 em
 * en — mesma resposta, 50 viagens ao CMS.
 *
 * 30s cobre um build inteiro com folga e ainda deixa o `nuxt dev` enxergar
 * conteúdo novo sem reiniciar. Não é cache de aplicação: é uma janela curta
 * para não martelar o CMS com a mesma pergunta.
 */
export const TTL_CACHE_PADRAO_MS = 30_000

interface EntradaCache {
  readonly expiraEm: number
  readonly resposta: Promise<unknown>
}

const cache = new Map<string, EntradaCache>()

/** Esvazia o cache. Existe para os testes não vazarem estado entre casos. */
export function limparCacheGraphql(): void {
  cache.clear()
}

/** Quantas respostas estão na janela agora. Usado nos testes. */
export function tamanhoCacheGraphql(): number {
  return cache.size
}

function chaveDeCache(
  url: string,
  query: string,
  variables?: Readonly<Record<string, unknown>>,
  headers?: Readonly<Record<string, string>>,
): string {
  return JSON.stringify([url, query, variables ?? null, headers ?? null])
}

async function executar<T>(
  url: string,
  options: GraphQlClientOptions,
  query: string,
  variables?: Readonly<Record<string, unknown>>,
): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(options.headers ?? {}),
      },
      body: JSON.stringify({ query, variables }),
      signal: options.signal,
    })
  } catch (cause) {
    throw new GraphQlHttpError(`Network error calling CMS GraphQL: ${(cause as Error).message}`, 0)
  }

  if (!response.ok) {
    throw new GraphQlHttpError(`CMS GraphQL responded HTTP ${response.status}`, response.status)
  }

  const payload = (await response.json()) as {
    data?: T
    errors?: readonly GraphQlError[]
  }

  if (payload.errors && payload.errors.length > 0) {
    throw new GraphQlHttpError(
      payload.errors[0]?.message ?? 'Unknown GraphQL error',
      response.status,
      payload.errors,
    )
  }
  if (!payload.data) {
    throw new GraphQlHttpError('CMS returned no data', response.status)
  }
  return payload.data
}

/**
 * Executes a GraphQL query and returns typed data.
 *
 * Consultas idênticas (mesma URL, query, variáveis e headers) dentro da
 * janela de `cacheTtlMs` compartilham uma única requisição. O que fica
 * guardado é a *promise*, não só o valor: o prerender renderiza rotas em
 * paralelo, então as chamadas concorrentes colapsam numa viagem só em vez
 * de cada uma abrir a sua.
 *
 * **Falha não fica em cache.** Um soluço do CMS não pode condenar o build
 * inteiro aos seeds — cada rota ganha uma chance nova. O preço é que, com o
 * CMS fora, o build tenta de novo por rota; é o comportamento que queremos.
 *
 * Com `signal`, o cache é pulado: a requisição pertence a quem pode
 * cancelá-la, e compartilhá-la deixaria um cancelamento derrubar a chamada
 * de outro.
 *
 * @throws {GraphQlHttpError} on HTTP error, network error, or GraphQL errors.
 */
export function graphqlRequest<T>(
  options: GraphQlClientOptions,
  query: string,
  variables?: Readonly<Record<string, unknown>>,
): Promise<T> {
  const url = `${options.baseUrl.replace(/\/$/, '')}/graphql`
  const ttl = options.cacheTtlMs ?? TTL_CACHE_PADRAO_MS

  if (ttl <= 0 || options.signal) {
    return executar<T>(url, options, query, variables)
  }

  const chave = chaveDeCache(url, query, variables, options.headers)
  const agora = Date.now()
  const emCache = cache.get(chave)
  if (emCache && emCache.expiraEm > agora) {
    return emCache.resposta as Promise<T>
  }

  const resposta = executar<T>(url, options, query, variables)
  cache.set(chave, { expiraEm: agora + ttl, resposta })
  // `.catch` aqui só desfaz o cache; quem chamou continua recebendo a
  // rejeição pela `resposta` original.
  resposta.catch(() => {
    if (cache.get(chave)?.resposta === resposta) cache.delete(chave)
  })

  return resposta
}

/**
 * Converts the frontend locale (`'pt-BR' | 'en'`) to the CMS enum value
 * (`'PT_BR' | 'EN'`). Unknown locales default to PT_BR.
 */
export function toCmsIdioma(locale: string): 'PT_BR' | 'EN' {
  return locale === 'en' ? 'EN' : 'PT_BR'
}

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
 * Executes a GraphQL query and returns typed data.
 *
 * @throws {GraphQlHttpError} on HTTP error, network error, or GraphQL errors.
 */
export async function graphqlRequest<T>(
  options: GraphQlClientOptions,
  query: string,
  variables?: Readonly<Record<string, unknown>>,
): Promise<T> {
  const url = `${options.baseUrl.replace(/\/$/, '')}/graphql`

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
    throw new GraphQlHttpError(
      `Network error calling CMS GraphQL: ${(cause as Error).message}`,
      0,
    )
  }

  if (!response.ok) {
    throw new GraphQlHttpError(
      `CMS GraphQL responded HTTP ${response.status}`,
      response.status,
    )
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
 * Converts the frontend locale (`'pt-BR' | 'en'`) to the CMS enum value
 * (`'PT_BR' | 'EN'`). Unknown locales default to PT_BR.
 */
export function toCmsIdioma(locale: string): 'PT_BR' | 'EN' {
  return locale === 'en' ? 'EN' : 'PT_BR'
}

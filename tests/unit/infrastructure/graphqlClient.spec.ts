import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

import {
  GraphQlHttpError,
  graphqlRequest,
  toCmsIdioma,
} from '@core/infrastructure/graphql/client'

describe('toCmsIdioma', () => {
  it('converte locale do frontend para o enum do CMS', () => {
    expect(toCmsIdioma('pt-BR')).toBe('PT_BR')
    expect(toCmsIdioma('en')).toBe('EN')
    expect(toCmsIdioma('xx')).toBe('PT_BR')
  })
})

describe('graphqlRequest', () => {
  const originalFetch = globalThis.fetch

  beforeEach(() => {
    globalThis.fetch = vi.fn()
  })

  afterEach(() => {
    globalThis.fetch = originalFetch
  })

  const query = 'query X { paginaInicial { idioma } }'

  it('POSTa em {base}/graphql e devolve data tipada', async () => {
    const mock = vi.mocked(globalThis.fetch)
    mock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({ data: { paginaInicial: { idioma: 'PT_BR' } } }),
        { status: 200 },
      ),
    )

    const data = await graphqlRequest<{ paginaInicial: { idioma: string } }>(
      { baseUrl: 'https://cms.example' },
      query,
      { idioma: 'PT_BR' },
    )

    expect(data.paginaInicial.idioma).toBe('PT_BR')
    expect(mock).toHaveBeenCalledOnce()
    const [url, init] = mock.mock.calls[0]
    expect(url).toBe('https://cms.example/graphql')
    expect(init?.method).toBe('POST')
    const body = JSON.parse(String(init?.body))
    expect(body.query).toBe(query)
    expect(body.variables).toEqual({ idioma: 'PT_BR' })
  })

  it('remove barra final da baseUrl antes de concatenar /graphql', async () => {
    const mock = vi.mocked(globalThis.fetch)
    mock.mockResolvedValueOnce(
      new Response(JSON.stringify({ data: {} }), { status: 200 }),
    )
    await graphqlRequest({ baseUrl: 'https://cms.example/' }, query)
    expect(mock.mock.calls[0][0]).toBe('https://cms.example/graphql')
  })

  it('lanca GraphQlHttpError com status quando HTTP falha', async () => {
    const mock = vi.mocked(globalThis.fetch)
    mock.mockResolvedValueOnce(new Response('oops', { status: 500 }))

    await expect(
      graphqlRequest({ baseUrl: 'https://cms.example' }, query),
    ).rejects.toMatchObject({
      name: 'GraphQlHttpError',
      status: 500,
    })
  })

  it('lanca GraphQlHttpError com a primeira mensagem de errors[] do payload', async () => {
    const mock = vi.mocked(globalThis.fetch)
    mock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          errors: [{ message: 'Validation failed', path: ['artigos'] }],
        }),
        { status: 200 },
      ),
    )

    const err = await graphqlRequest({ baseUrl: 'https://cms.example' }, query).catch(
      (e) => e,
    )
    expect(err).toBeInstanceOf(GraphQlHttpError)
    expect((err as GraphQlHttpError).message).toContain('Validation failed')
  })

  it('converte erro de rede em GraphQlHttpError status=0', async () => {
    const mock = vi.mocked(globalThis.fetch)
    mock.mockRejectedValueOnce(new TypeError('network down'))

    const err = await graphqlRequest({ baseUrl: 'https://cms.example' }, query).catch(
      (e) => e,
    )
    expect(err).toBeInstanceOf(GraphQlHttpError)
    expect((err as GraphQlHttpError).status).toBe(0)
  })
})

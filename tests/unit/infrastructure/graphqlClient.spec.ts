import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

import {
  GraphQlHttpError,
  graphqlRequest,
  limparCacheGraphql,
  tamanhoCacheGraphql,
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
    // O cliente deduplica consultas idênticas numa janela de 30s. Sem
    // limpar, um caso herdaria a resposta do anterior.
    limparCacheGraphql()
  })

  afterEach(() => {
    globalThis.fetch = originalFetch
  })

  const query = 'query X { paginaInicial { idioma } }'

  it('POSTa em {base}/graphql e devolve data tipada', async () => {
    const mock = vi.mocked(globalThis.fetch)
    mock.mockResolvedValueOnce(
      new Response(JSON.stringify({ data: { paginaInicial: { idioma: 'PT_BR' } } }), {
        status: 200,
      }),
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
    mock.mockResolvedValueOnce(new Response(JSON.stringify({ data: {} }), { status: 200 }))
    await graphqlRequest({ baseUrl: 'https://cms.example/' }, query)
    expect(mock.mock.calls[0][0]).toBe('https://cms.example/graphql')
  })

  it('lanca GraphQlHttpError com status quando HTTP falha', async () => {
    const mock = vi.mocked(globalThis.fetch)
    mock.mockResolvedValueOnce(new Response('oops', { status: 500 }))

    await expect(graphqlRequest({ baseUrl: 'https://cms.example' }, query)).rejects.toMatchObject({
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

    const err = await graphqlRequest({ baseUrl: 'https://cms.example' }, query).catch((e) => e)
    expect(err).toBeInstanceOf(GraphQlHttpError)
    expect((err as GraphQlHttpError).message).toContain('Validation failed')
  })

  it('converte erro de rede em GraphQlHttpError status=0', async () => {
    const mock = vi.mocked(globalThis.fetch)
    mock.mockRejectedValueOnce(new TypeError('network down'))

    const err = await graphqlRequest({ baseUrl: 'https://cms.example' }, query).catch((e) => e)
    expect(err).toBeInstanceOf(GraphQlHttpError)
    expect((err as GraphQlHttpError).status).toBe(0)
  })
})

describe('graphqlRequest — deduplicação', () => {
  const originalFetch = globalThis.fetch
  const query = 'query X { configuracaoSite { nomeSite } }'

  const respostaOk = () =>
    new Response(JSON.stringify({ data: { configuracaoSite: { nomeSite: 'x' } } }), {
      status: 200,
    })

  beforeEach(() => {
    globalThis.fetch = vi.fn()
    limparCacheGraphql()
  })

  afterEach(() => {
    globalThis.fetch = originalFetch
    vi.useRealTimers()
  })

  it('consultas identicas em sequencia fazem uma requisicao so', async () => {
    const mock = vi.mocked(globalThis.fetch)
    mock.mockImplementation(async () => respostaOk())

    const a = await graphqlRequest({ baseUrl: 'https://cms.example' }, query, {
      idioma: 'PT_BR',
    })
    const b = await graphqlRequest({ baseUrl: 'https://cms.example' }, query, {
      idioma: 'PT_BR',
    })

    expect(mock).toHaveBeenCalledOnce()
    expect(a).toEqual(b)
  })

  it('consultas identicas concorrentes colapsam numa viagem', async () => {
    // O prerender renderiza rotas em paralelo: guardar a promise, e nao so
    // o valor, e o que impede 26 chamadas simultaneas de virarem 26 fetchs.
    const mock = vi.mocked(globalThis.fetch)
    mock.mockImplementation(async () => respostaOk())

    await Promise.all(
      Array.from({ length: 10 }, () =>
        graphqlRequest({ baseUrl: 'https://cms.example' }, query, { idioma: 'PT_BR' }),
      ),
    )

    expect(mock).toHaveBeenCalledOnce()
  })

  it('variaveis diferentes sao consultas diferentes', async () => {
    const mock = vi.mocked(globalThis.fetch)
    mock.mockImplementation(async () => respostaOk())

    await graphqlRequest({ baseUrl: 'https://cms.example' }, query, { idioma: 'PT_BR' })
    await graphqlRequest({ baseUrl: 'https://cms.example' }, query, { idioma: 'EN' })

    expect(mock).toHaveBeenCalledTimes(2)
  })

  it('bases diferentes sao consultas diferentes', async () => {
    const mock = vi.mocked(globalThis.fetch)
    mock.mockImplementation(async () => respostaOk())

    await graphqlRequest({ baseUrl: 'https://cms.example' }, query)
    await graphqlRequest({ baseUrl: 'https://outro.example' }, query)

    expect(mock).toHaveBeenCalledTimes(2)
  })

  it('NAO guarda falha: a proxima chamada tenta de novo', async () => {
    // Um soluco do CMS nao pode condenar o build inteiro aos seeds.
    const mock = vi.mocked(globalThis.fetch)
    mock.mockRejectedValueOnce(new TypeError('network down'))
    mock.mockResolvedValueOnce(respostaOk())

    await expect(graphqlRequest({ baseUrl: 'https://cms.example' }, query)).rejects.toBeInstanceOf(
      GraphQlHttpError,
    )
    expect(tamanhoCacheGraphql()).toBe(0)

    await expect(graphqlRequest({ baseUrl: 'https://cms.example' }, query)).resolves.toBeDefined()
    expect(mock).toHaveBeenCalledTimes(2)
  })

  it('cacheTtlMs 0 desliga o cache', async () => {
    const mock = vi.mocked(globalThis.fetch)
    mock.mockImplementation(async () => respostaOk())

    await graphqlRequest({ baseUrl: 'https://cms.example', cacheTtlMs: 0 }, query)
    await graphqlRequest({ baseUrl: 'https://cms.example', cacheTtlMs: 0 }, query)

    expect(mock).toHaveBeenCalledTimes(2)
    expect(tamanhoCacheGraphql()).toBe(0)
  })

  it('passada a janela, consulta de novo', async () => {
    vi.useFakeTimers()
    const mock = vi.mocked(globalThis.fetch)
    mock.mockImplementation(async () => respostaOk())

    await graphqlRequest({ baseUrl: 'https://cms.example', cacheTtlMs: 1000 }, query)
    vi.advanceTimersByTime(1001)
    await graphqlRequest({ baseUrl: 'https://cms.example', cacheTtlMs: 1000 }, query)

    expect(mock).toHaveBeenCalledTimes(2)
  })

  it('com signal, nao compartilha requisicao', async () => {
    // A requisicao pertence a quem pode cancela-la: compartilhar deixaria
    // um cancelamento derrubar a chamada de outro.
    const mock = vi.mocked(globalThis.fetch)
    mock.mockImplementation(async () => respostaOk())
    const signal = new AbortController().signal

    await graphqlRequest({ baseUrl: 'https://cms.example', signal }, query)
    await graphqlRequest({ baseUrl: 'https://cms.example', signal }, query)

    expect(mock).toHaveBeenCalledTimes(2)
    expect(tamanhoCacheGraphql()).toBe(0)
  })
})

/**
 * URL canônica da página.
 *
 * `NUXT_PUBLIC_SITE_URL` tem default `http://localhost:3000`. Publicar um
 * build sem essa variável definida assava
 * `<link rel="canonical" href="http://localhost:3000/...">` em toda página
 * estática — o build atual tinha exatamente isso. Canonical errado é pior
 * que canonical nenhum: manda mecanismo de busca e quem compartilha o link
 * para a máquina de quem gerou o site.
 *
 * Então: canonical só sai quando a base está configurada de verdade.
 */

/** A base serve como canonical? Só http(s) absoluto e fora de localhost. */
export function baseCanonicaValida(siteUrl: string): boolean {
  if (!siteUrl) return false
  let url: URL
  try {
    url = new URL(siteUrl)
  } catch {
    return false
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false
  const host = url.hostname.toLowerCase()
  return (
    host !== 'localhost' &&
    !host.endsWith('.localhost') &&
    host !== '127.0.0.1' &&
    host !== '[::1]' &&
    host !== '::1' &&
    host !== '0.0.0.0'
  )
}

/** Junta base e caminho sem barra dupla. `undefined` quando a base não serve. */
export function montarCanonical(siteUrl: string, path: string): string | undefined {
  if (!baseCanonicaValida(siteUrl)) return undefined
  return `${siteUrl.replace(/\/$/, '')}${path}`
}

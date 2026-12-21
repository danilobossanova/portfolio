/**
 * Validação de esquema para URLs que vêm de fora do repositório.
 *
 * O CMS alimenta `SocialLink.href`, que o template joga direto num
 * `<a :href>`. Um `javascript:alert(document.cookie)` cadastrado lá viraria
 * execução de script no clique — XSS armazenado, com o agravante de ficar
 * assado no HTML estático do `generate` e servido a todo visitante.
 *
 * A defesa é allowlist de esquema, nunca blocklist: esquemas perigosos são
 * muitos (`javascript:`, `vbscript:`, `data:text/html`, `blob:`...) e a lista
 * cresce. Aqui só passa o que a gente sabe que é seguro.
 */

/** Esquemas aceitos em link de navegação. */
const ESQUEMAS_DE_LINK = new Set(['http:', 'https:', 'mailto:', 'tel:'])

/**
 * Esquemas aceitos em mídia. `data:` só para imagem — `data:text/html`
 * carregaria documento com script em contextos que seguem o tipo MIME.
 */
const ESQUEMAS_DE_MIDIA = new Set(['http:', 'https:'])

/**
 * Extrai o esquema como o navegador faria.
 *
 * Navegador ignora caracteres de controle e espaços ao resolver o esquema,
 * então `java\tscript:alert(1)` e ` javascript:alert(1)` são `javascript:`
 * para ele. Limpamos antes de olhar, senão a validação passaria por fora.
 */
function esquemaDe(url: string): string | null {
  const limpa = url.replace(/[\u0000-\u0020\u007f-\u009f]/g, '')
  const casou = /^([a-z][a-z0-9+.-]*):/i.exec(limpa)
  return casou ? `${casou[1].toLowerCase()}:` : null
}

/**
 * Devolve a URL se for segura para `href`, ou `undefined` se não for.
 *
 * URL relativa (`/artigos`, `#topo`, `imagem.webp`) não tem esquema e passa:
 * resolve contra a própria origem e não troca de interpretador.
 */
export function urlDeLinkSegura(url: string | null | undefined): string | undefined {
  if (!url) return undefined
  const esquema = esquemaDe(url)
  if (esquema === null) return url
  return ESQUEMAS_DE_LINK.has(esquema) ? url : undefined
}

/** Mesma ideia para `src` de mídia: só http(s) e relativa. */
export function urlDeMidiaSegura(url: string | null | undefined): string | undefined {
  if (!url) return undefined
  const esquema = esquemaDe(url)
  if (esquema === null) return url
  if (esquema === 'data:' && /^data:image\//i.test(url.trimStart())) return url
  return ESQUEMAS_DE_MIDIA.has(esquema) ? url : undefined
}

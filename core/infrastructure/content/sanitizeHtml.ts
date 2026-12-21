import sanitizeHtmlLib from 'sanitize-html'

/**
 * Sanitização do HTML que vira `v-html`.
 *
 * `RichTextRenderer` injeta HTML cru na página. Hoje esse HTML vem do CMS do
 * dono do site, mas "fonte confiável" é uma suposição, não uma garantia: se o
 * CMS for comprometido ou se a sanitização dele falhar, o conteúdo vira XSS
 * armazenado — e pior, assado no HTML estático do `generate`, servido a todo
 * visitante até o próximo build.
 *
 * Por isso a sanitização acontece **aqui**, na fronteira da infraestrutura, e
 * não no componente: o componente recebe HTML que já é seguro por contrato, e
 * qualquer origem nova (CMS, API, comentários) entra por este mesmo funil.
 *
 * É allowlist, nunca blocklist. Só as tags e atributos listados sobrevivem;
 * `<script>`, `<iframe>`, `<style>`, `on*=` e `javascript:` não estão na
 * lista, então somem sem a gente precisar enumerá-los.
 */

/**
 * Tags permitidas no corpo de artigo e no case.
 *
 * Conferido contra o CMS em produção: o `conteudoHtml` real usa apenas
 * `p`, `h2`, `h3`, `ul`, `li`, `strong` e `a`. A lista é mais larga que isso
 * de propósito, para cobrir o que o editor do CMS consegue produzir sem a
 * gente ter que mexer aqui a cada post — e o `.rich-text` já estiliza todas.
 */
const TAGS_PERMITIDAS = [
  'p',
  'br',
  'hr',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'sup',
  'sub',
  'mark',
  'ul',
  'ol',
  'li',
  'blockquote',
  'pre',
  'code',
  'a',
  'img',
  'figure',
  'figcaption',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'caption',
  'span',
  'div',
]

export const opcoesDeSanitizacao: sanitizeHtmlLib.IOptions = {
  allowedTags: TAGS_PERMITIDAS,
  allowedAttributes: {
    a: ['href', 'name', 'target', 'rel', 'title'],
    img: ['src', 'alt', 'title', 'width', 'height', 'loading', 'decoding'],
    // `class` só onde a tipografia precisa: o highlight.js marca o bloco de
    // código com `hljs` e `language-*`, e sem isso o destaque some.
    code: ['class'],
    pre: ['class'],
    span: ['class'],
    th: ['colspan', 'rowspan', 'scope'],
    td: ['colspan', 'rowspan'],
  },
  /**
   * Só esses esquemas em `href`. `javascript:` e `data:` ficam de fora —
   * mesma política de `safeUrl.ts`, aplicada agora dentro do HTML.
   */
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedSchemesByTag: { img: ['http', 'https'] },
  allowProtocolRelative: true,
  /**
   * Link que abre em aba nova sai daqui com `rel` — é a mesma regra do
   * CLAUDE.md, garantida na fronteira em vez de confiada ao CMS.
   */
  transformTags: {
    a: (nomeTag, atributos) => {
      const href = atributos.href ?? ''
      const externo = /^https?:\/\//i.test(href)
      return {
        tagName: nomeTag,
        attribs: externo
          ? { ...atributos, target: '_blank', rel: 'noopener noreferrer' }
          : atributos,
      }
    },
  },
  // Conteúdo de <script>/<style> é descartado junto com a tag, não
  // mantido como texto solto na página.
  nonTextTags: ['script', 'style', 'textarea', 'option', 'noscript'],
}

/** Devolve o HTML sem nada que execute. String vazia entra, string vazia sai. */
export function sanitizarHtml(html: string | null | undefined): string {
  if (!html) return ''
  return sanitizeHtmlLib(html, opcoesDeSanitizacao)
}

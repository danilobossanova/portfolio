import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import { sanitizarHtml } from './sanitizeHtml'

/**
 * Conversão markdown → HTML na fronteira da infraestrutura.
 *
 * Decisão de arquitetura: o contrato do domínio para texto longo
 * (`Article.body`, `Project.context`/`solution`/`result`/`body`) é **HTML
 * sanitizado**, não markdown. O CMS já entrega HTML (`conteudoHtml`,
 * `contextoHtml`...); os seeds estáticos são markdown e passam por aqui
 * antes de virarem entidade.
 *
 * Por que normalizar aqui e não no domínio ou na apresentação:
 * - O domínio não ganha um campo de formato só para servir ao renderizador;
 *   o shape das entidades fica igual (`body: string`).
 * - A apresentação não precisa saber de onde o conteúdo veio. Trocar a flag
 *   `useHttpRepositories` não muda uma linha de componente.
 * - A conversão é feita uma vez, no `generate`, e não a cada render.
 *
 * Segurança:
 * - `html: false` bloqueia <script> e HTML cru dentro do markdown.
 * - A origem é confiável: markdown de seed escrito pelo dono do site e HTML
 *   do CMS, que já sanitiza na escrita. Se um dia aceitarmos conteúdo de
 *   terceiros (comentários, por exemplo), o lugar de passar DOMPurify é
 *   aqui e no mapper do CMS — nunca no componente, que recebe o HTML pronto.
 */
const md: MarkdownIt = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true,
  breaks: false,
  highlight(code, lang) {
    const language = lang && hljs.getLanguage(lang) ? lang : ''
    if (language) {
      try {
        const highlighted = hljs.highlight(code, { language, ignoreIllegals: true }).value
        return `<pre class="hljs"><code class="language-${language}">${highlighted}</code></pre>`
      } catch {
        /* cai para o bloco sem destaque */
      }
    }
    return `<pre class="hljs"><code>${md.utils.escapeHtml(code)}</code></pre>`
  },
})

// Links externos abrem em nova aba com noopener.
const defaultLinkOpen =
  md.renderer.rules.link_open ??
  function (tokens, idx, options, _env, self) {
    return self.renderToken(tokens, idx, options)
  }

md.renderer.rules.link_open = function (tokens, idx, options, env, self) {
  const token = tokens[idx]
  const href = token.attrGet('href') ?? ''
  const isExternal = /^https?:\/\//.test(href)
  if (isExternal) {
    token.attrSet('target', '_blank')
    token.attrSet('rel', 'noopener noreferrer')
  }
  return defaultLinkOpen(tokens, idx, options, env, self)
}

/**
 * Cache de render. Seguro porque `renderizarMarkdown` é pura e só os seeds
 * estáticos passam por aqui — o conteúdo do CMS já chega em HTML. O número
 * de chaves é limitado pelo tamanho do seed, não pelo tráfego.
 */
const cache = new Map<string, string>()

/** Renderiza markdown para HTML. String vazia entra, string vazia sai. */
export function renderizarMarkdown(source: string): string {
  if (!source) return ''
  const emCache = cache.get(source)
  if (emCache !== undefined) return emCache
  /**
   * `html: false` já escapa HTML cru dentro do markdown, então o sanitizador
   * aqui é redundante — hoje. É de propósito: ele garante o contrato de
   * saída mesmo que alguém ligue `html: true` um dia, e deixa as duas
   * origens (seed e CMS) passando exatamente pelo mesmo funil.
   */
  const html = sanitizarHtml(md.render(source))
  cache.set(source, html)
  return html
}

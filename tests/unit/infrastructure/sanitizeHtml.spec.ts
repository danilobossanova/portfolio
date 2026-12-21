import { describe, it, expect } from 'vitest'
import { sanitizarHtml } from '@core/infrastructure/content/sanitizeHtml'

describe('sanitizarHtml', () => {
  it('preserva o HTML que o CMS realmente produz', () => {
    // Amostra do conteudoHtml real: p, h2, h3, ul, li, strong, a.
    const entrada =
      '<p>Texto com <strong>enfase</strong>.</p>' +
      '<h2>Secao</h2><h3>Sub</h3>' +
      '<ul><li>um</li><li>dois</li></ul>' +
      '<p><a href="https://exemplo.dev">link</a></p>'
    const saida = sanitizarHtml(entrada)
    expect(saida).toContain('<strong>enfase</strong>')
    expect(saida).toContain('<h2>Secao</h2>')
    expect(saida).toContain('<li>um</li>')
    expect(saida).toContain('href="https://exemplo.dev"')
  })

  it('remove script e o conteudo dele', () => {
    const saida = sanitizarHtml('<p>ok</p><script>alert(document.cookie)</script>')
    expect(saida).toContain('<p>ok</p>')
    expect(saida).not.toContain('script')
    expect(saida).not.toContain('alert')
  })

  it('remove handler inline — o vetor que sobrevive a remocao de <script>', () => {
    const saida = sanitizarHtml('<img src="x" onerror="alert(1)"><p onclick="alert(2)">a</p>')
    expect(saida).not.toContain('onerror')
    expect(saida).not.toContain('onclick')
    expect(saida).not.toContain('alert')
  })

  it('remove href com javascript: mantendo o texto do link', () => {
    const saida = sanitizarHtml('<a href="javascript:alert(1)">clique</a>')
    expect(saida).not.toContain('javascript')
    expect(saida).toContain('clique')
  })

  it('remove iframe, object, embed, form e style', () => {
    const saida = sanitizarHtml(
      '<iframe src="https://evil.test"></iframe>' +
        '<object data="x"></object><embed src="x">' +
        '<form action="https://evil.test"><input name="senha"></form>' +
        '<style>body{display:none}</style>',
    )
    for (const proibido of ['iframe', 'object', 'embed', '<form', '<input', 'style']) {
      expect(saida).not.toContain(proibido)
    }
  })

  it('garante rel em link externo mesmo se o CMS esquecer', () => {
    const saida = sanitizarHtml('<a href="https://exemplo.dev" target="_blank">x</a>')
    expect(saida).toContain('rel="noopener noreferrer"')
  })

  it('nao poe target em link interno', () => {
    const saida = sanitizarHtml('<a href="/artigos">x</a>')
    expect(saida).not.toContain('target=')
  })

  it('mantem as classes do highlight.js', () => {
    const saida = sanitizarHtml(
      '<pre class="hljs"><code class="language-ts"><span class="hljs-keyword">const</span></code></pre>',
    )
    expect(saida).toContain('class="hljs"')
    expect(saida).toContain('language-ts')
    expect(saida).toContain('hljs-keyword')
  })

  it('trata vazio e nulo', () => {
    expect(sanitizarHtml('')).toBe('')
    expect(sanitizarHtml(null)).toBe('')
    expect(sanitizarHtml(undefined)).toBe('')
  })
})

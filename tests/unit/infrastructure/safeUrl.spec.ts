import { describe, it, expect } from 'vitest'
import { urlDeLinkSegura, urlDeMidiaSegura } from '@core/infrastructure/content/safeUrl'

describe('urlDeLinkSegura', () => {
  it('deixa passar os esquemas de navegacao', () => {
    expect(urlDeLinkSegura('https://github.com/x')).toBe('https://github.com/x')
    expect(urlDeLinkSegura('http://exemplo.dev')).toBe('http://exemplo.dev')
    expect(urlDeLinkSegura('mailto:alguem@exemplo.dev')).toBe('mailto:alguem@exemplo.dev')
    expect(urlDeLinkSegura('tel:+5511999999999')).toBe('tel:+5511999999999')
  })

  it('deixa passar URL relativa', () => {
    expect(urlDeLinkSegura('/artigos')).toBe('/artigos')
    expect(urlDeLinkSegura('#topo')).toBe('#topo')
    expect(urlDeLinkSegura('imagem.webp')).toBe('imagem.webp')
  })

  it('barra javascript: — o vetor principal', () => {
    expect(urlDeLinkSegura('javascript:alert(1)')).toBeUndefined()
    expect(urlDeLinkSegura('JaVaScRiPt:alert(1)')).toBeUndefined()
  })

  it('barra o esquema escondido com espaco e caractere de controle', () => {
    // O navegador ignora esses caracteres ao resolver o esquema; se a
    // validacao nao limpar antes de olhar, passa por fora.
    expect(urlDeLinkSegura(' javascript:alert(1)')).toBeUndefined()
    expect(urlDeLinkSegura('java\tscript:alert(1)')).toBeUndefined()
    expect(urlDeLinkSegura('java\nscript:alert(1)')).toBeUndefined()
    expect(urlDeLinkSegura('\u0000javascript:alert(1)')).toBeUndefined()
  })

  it('barra os outros esquemas que executam', () => {
    expect(urlDeLinkSegura('vbscript:msgbox(1)')).toBeUndefined()
    expect(urlDeLinkSegura('data:text/html,<script>alert(1)</script>')).toBeUndefined()
    expect(urlDeLinkSegura('blob:https://exemplo.dev/abc')).toBeUndefined()
    expect(urlDeLinkSegura('file:///etc/passwd')).toBeUndefined()
  })

  it('trata vazio e nulo', () => {
    expect(urlDeLinkSegura('')).toBeUndefined()
    expect(urlDeLinkSegura(null)).toBeUndefined()
    expect(urlDeLinkSegura(undefined)).toBeUndefined()
  })
})

describe('urlDeMidiaSegura', () => {
  it('aceita http, https e relativa', () => {
    expect(urlDeMidiaSegura('https://cms.exemplo/x.webp')).toBe('https://cms.exemplo/x.webp')
    expect(urlDeMidiaSegura('/midia/x.webp')).toBe('/midia/x.webp')
  })

  it('aceita data: de imagem e recusa os outros data:', () => {
    const png = 'data:image/png;base64,iVBORw0KGgo='
    expect(urlDeMidiaSegura(png)).toBe(png)
    expect(urlDeMidiaSegura('data:text/html,<script>alert(1)</script>')).toBeUndefined()
  })

  it('recusa mailto e javascript em midia', () => {
    expect(urlDeMidiaSegura('mailto:x@y.z')).toBeUndefined()
    expect(urlDeMidiaSegura('javascript:alert(1)')).toBeUndefined()
  })
})

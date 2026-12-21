import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import RichTextRenderer from '~/components/common/RichTextRenderer.vue'

/**
 * Amostra real do CMS (artigoPorSlug.conteudoHtml): parágrafos, subtítulo,
 * ênfase e um link externo que o próprio CMS já marca com rel.
 */
const HTML_DO_CMS =
  '<p>Quando falamos de APIs REST, a <strong>maioria</strong> pensa em CRUD.</p>' +
  '<h2>O princípio</h2>' +
  '<p>Veja <a href="https://exemplo.dev" target="_blank" rel="noopener noreferrer">a fonte</a>.</p>'

describe('RichTextRenderer', () => {
  it('renderiza o HTML do CMS como elementos, nao como texto escapado', () => {
    // Era exatamente aqui que o bug aparecia: com markdown-it no caminho,
    // o visitante via "<p>" literal na tela.
    const wrapper = mount(RichTextRenderer, { props: { html: HTML_DO_CMS } })
    expect(wrapper.findAll('p')).toHaveLength(2)
    expect(wrapper.find('strong').text()).toBe('maioria')
    expect(wrapper.find('h2').text()).toBe('O princípio')
    expect(wrapper.text()).not.toContain('<p>')
  })

  it('preserva rel e target dos links que vem do CMS', () => {
    const wrapper = mount(RichTextRenderer, { props: { html: HTML_DO_CMS } })
    const link = wrapper.find('a')
    expect(link.attributes('target')).toBe('_blank')
    expect(link.attributes('rel')).toBe('noopener noreferrer')
  })

  it('nao converte markdown — o contrato de entrada e HTML', () => {
    // A conversao vive na infraestrutura. Se alguem voltar a passar markdown
    // daqui, este teste denuncia em vez de deixar vazar para a tela.
    const wrapper = mount(RichTextRenderer, { props: { html: '## Titulo' } })
    expect(wrapper.find('h2').exists()).toBe(false)
    expect(wrapper.text()).toBe('## Titulo')
  })

  it('aplica a variante compacta so quando pedida', () => {
    const base = mount(RichTextRenderer, { props: { html: '<p>x</p>' } })
    expect(base.classes()).toContain('rich-text')
    expect(base.classes()).not.toContain('rich-text--sm')

    const compacto = mount(RichTextRenderer, { props: { html: '<p>x</p>', size: 'sm' } })
    expect(compacto.classes()).toContain('rich-text--sm')
  })
  it('repassa class de quem o usa — um unico no raiz', () => {
    // Comentario no topo do template daria dois nos raiz ao componente, e o
    // Vue para de repassar atributos. Este teste segura isso.
    const wrapper = mount(RichTextRenderer, {
      props: { html: '<p>x</p>' },
      attrs: { class: 'mt-4' },
    })
    expect(wrapper.classes()).toContain('rich-text')
    expect(wrapper.classes()).toContain('mt-4')
  })
})

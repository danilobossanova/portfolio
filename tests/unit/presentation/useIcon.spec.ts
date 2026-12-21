import { describe, it, expect } from 'vitest'
import { useIcon, useStackIcon } from '~/composables/useIcon'

describe('useIcon', () => {
  it('resolve o nome em PascalCase dos seeds', () => {
    expect(useIcon('Layers')).toBeTruthy()
    expect(useIcon('Brain')).toBeTruthy()
  })

  it('normaliza o kebab-case que o CMS usa', () => {
    expect(useIcon('panels-top-left')).toBe(useIcon('PanelsTopLeft'))
    expect(useIcon('share-2')).toBe(useIcon('Share2'))
    expect(useIcon('file-text')).toBe(useIcon('FileText'))
    expect(useIcon('brain')).toBe(useIcon('Brain'))
  })

  it('cai no fallback para nome desconhecido', () => {
    expect(useIcon('nao-existe')).toBe(useIcon('Layers'))
  })

  it('nao devolve membro herdado do prototype', () => {
    // Um icone chamado `constructor` cadastrado no CMS devolveria uma funcao
    // em vez de undefined, e o <component :is> tentaria renderiza-la.
    const fallback = useIcon('Layers')
    for (const chave of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
      expect(useIcon(chave)).toBe(fallback)
    }
  })
})

describe('useStackIcon', () => {
  it('resolve os stacks conhecidos e cai no fallback nos demais', () => {
    expect(useStackIcon('backend')).toBeTruthy()
    expect(useStackIcon('desconhecido')).toBe(useStackIcon('outro-desconhecido'))
  })

  it('nao devolve membro herdado do prototype', () => {
    const fallback = useStackIcon('desconhecido')
    expect(useStackIcon('constructor')).toBe(fallback)
    expect(useStackIcon('toString')).toBe(fallback)
  })
})

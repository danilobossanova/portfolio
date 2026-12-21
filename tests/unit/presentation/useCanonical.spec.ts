import { describe, it, expect } from 'vitest'
import { baseCanonicaValida, montarCanonical } from '~/composables/useCanonical'

describe('baseCanonicaValida', () => {
  it('aceita o dominio real em https', () => {
    expect(baseCanonicaValida('https://danilofernando.dev')).toBe(true)
    expect(baseCanonicaValida('http://danilofernando.dev')).toBe(true)
  })

  it('recusa a base default de desenvolvimento', () => {
    // Era o que estava assado no build: canonical apontando para a maquina
    // de quem gerou o site.
    expect(baseCanonicaValida('http://localhost:3000')).toBe(false)
    expect(baseCanonicaValida('http://127.0.0.1:3000')).toBe(false)
    expect(baseCanonicaValida('http://app.localhost:3000')).toBe(false)
    expect(baseCanonicaValida('http://0.0.0.0:3000')).toBe(false)
  })

  it('recusa vazio e lixo', () => {
    expect(baseCanonicaValida('')).toBe(false)
    expect(baseCanonicaValida('nao-e-url')).toBe(false)
    expect(baseCanonicaValida('file:///tmp')).toBe(false)
  })
})

describe('montarCanonical', () => {
  it('junta sem barra dupla', () => {
    expect(montarCanonical('https://site.dev/', '/artigos')).toBe('https://site.dev/artigos')
    expect(montarCanonical('https://site.dev', '/artigos')).toBe('https://site.dev/artigos')
  })

  it('devolve undefined quando a base nao serve', () => {
    expect(montarCanonical('http://localhost:3000', '/artigos')).toBeUndefined()
  })
})

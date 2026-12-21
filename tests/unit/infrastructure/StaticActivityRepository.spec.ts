import { describe, it, expect } from 'vitest'
import { StaticActivityRepository } from '@core/infrastructure/repositories/static/StaticActivityRepository'

describe('StaticActivityRepository', () => {
  const repo = new StaticActivityRepository()

  it('returns a complete pt-BR snapshot', async () => {
    const snapshot = await repo.getSnapshot('pt-BR')

    expect(snapshot.coding.total).toBeTruthy()
    expect(snapshot.coding.languages.length).toBeGreaterThan(0)
    expect(snapshot.code.commitsPerYear).toBeGreaterThan(0)
    expect(snapshot.code.repositories.length).toBeGreaterThan(0)
    expect(snapshot.tracks.length).toBeGreaterThan(0)
  })

  it('localises the prose fields for en', async () => {
    const [pt, en] = await Promise.all([repo.getSnapshot('pt-BR'), repo.getSnapshot('en')])

    expect(en.code.repositories[0]!.description).not.toBe(pt.code.repositories[0]!.description)
    expect(en.tracks[0]!.mood).not.toBe(pt.tracks[0]!.mood)
    // Non-prose values stay identical across locales.
    expect(en.coding.total).toBe(pt.coding.total)
    expect(en.code.commitsPerYear).toBe(pt.code.commitsPerYear)
  })

  it('exposes a heatmap with frozen dates and coherent levels', async () => {
    const { contributions } = (await repo.getSnapshot('pt-BR')).code

    // 3 rows x 12 columns in the design grid.
    expect(contributions.length).toBe(36)
    for (const cell of contributions) {
      expect(cell.date).toMatch(/^\d{2}\/\d{2}$/)
      expect([0, 1, 2]).toContain(cell.level)
      // Level 0 means no contribution; any other level must carry commits.
      expect(cell.level === 0 ? cell.commits === 0 : cell.commits > 0).toBe(true)
    }
  })

  it('falls back to pt-BR for an unknown locale', async () => {
    const [fallback, pt] = await Promise.all([repo.getSnapshot('xx'), repo.getSnapshot('pt-BR')])
    expect(fallback).toEqual(pt)
  })
})

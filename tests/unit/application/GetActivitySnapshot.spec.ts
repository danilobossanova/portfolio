import { describe, it, expect, vi } from 'vitest'
import { GetActivitySnapshot } from '@core/application/usecases/activity/GetActivitySnapshot'
import type { ActivityRepository } from '@core/domain/repositories/ActivityRepository'
import type { ActivitySnapshot } from '@core/domain/entities/Activity'

const fakeSnapshot: ActivitySnapshot = {
  coding: {
    total: '10h 00m',
    languages: [{ name: 'Java', duration: '10h 00m', percent: 100 }],
  },
  code: {
    commitsPerYear: 10,
    contributions: [{ date: '01/01', commits: 1, level: 1 }],
    repositories: [
      { name: 'repo', description: 'desc', language: 'Java', stars: 1, url: 'https://example.com' },
    ],
  },
  tracks: [{ id: 't', title: 'T', artist: 'A', duration: '1:00', mood: 'focus' }],
}

describe('GetActivitySnapshot', () => {
  it('delegates to the repository with the locale', async () => {
    const repo: ActivityRepository = {
      getSnapshot: vi.fn().mockResolvedValue(fakeSnapshot),
    }
    const useCase = new GetActivitySnapshot(repo)

    const result = await useCase.execute('en')

    expect(repo.getSnapshot).toHaveBeenCalledWith('en')
    expect(result).toEqual(fakeSnapshot)
  })
})

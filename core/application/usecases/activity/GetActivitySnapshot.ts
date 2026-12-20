import type { ActivitySnapshot } from '@core/domain/entities/Activity'
import type { ActivityRepository } from '@core/domain/repositories/ActivityRepository'

export class GetActivitySnapshot {
  constructor(private readonly repository: ActivityRepository) {}

  execute(locale: string): Promise<ActivitySnapshot> {
    return this.repository.getSnapshot(locale)
  }
}

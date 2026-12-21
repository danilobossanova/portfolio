import type { ActivitySnapshot } from '@core/domain/entities/Activity'
import type { ActivityRepository } from '@core/domain/repositories/ActivityRepository'
import { activityData } from '@core/infrastructure/data/activity'

const DEFAULT_LOCALE = 'pt-BR'

export class StaticActivityRepository implements ActivityRepository {
  async getSnapshot(locale: string): Promise<ActivitySnapshot> {
    return activityData[locale] ?? activityData[DEFAULT_LOCALE]!
  }
}

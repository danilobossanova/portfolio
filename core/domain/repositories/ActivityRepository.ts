import type { ActivitySnapshot } from '../entities/Activity'

/**
 * Port (Clean Architecture) — consumers depend on this interface, not on any
 * concrete source (static seed today; WakaTime / GitHub / Spotify through the
 * CMS later).
 *
 * The snapshot is fetched as a whole: the three providers are rendered in one
 * section, so splitting them into separate calls would only multiply requests.
 */
export interface ActivityRepository {
  getSnapshot(locale: string): Promise<ActivitySnapshot>
}

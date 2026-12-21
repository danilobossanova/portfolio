import type { ActivitySnapshot } from '@core/domain/entities/Activity'

/**
 * Vue composable wrapping the activity use case with Nuxt's data layer.
 * Resolves at prerender time, so the section ships as static HTML.
 */
export const useActivitySnapshot = () => {
  const container = useContainer()
  const { locale } = useI18n()
  return useAsyncData<ActivitySnapshot | null>(
    () => `activity-${locale.value}`,
    () => container.getActivitySnapshot.execute(locale.value),
    { watch: [locale] },
  )
}

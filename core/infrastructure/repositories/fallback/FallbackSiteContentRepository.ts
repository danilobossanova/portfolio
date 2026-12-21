import type { SiteProfile } from '@core/domain/entities/SiteProfile'
import type { Principle } from '@core/domain/entities/Principle'
import type { ExperienceStack } from '@core/domain/entities/Experience'
import type { Attitude } from '@core/domain/entities/Attitude'
import type { SiteContentRepository } from '@core/domain/repositories/SiteContentRepository'
import { comFallback } from './withFallback'

/**
 * Mesma política do `FallbackProjectRepository`, para o conteúdo do site.
 *
 * Aqui o fallback pesa mais que nos outros: `getProfile` alimenta o hero, o
 * manifesto e os links de contato da home. Sem ele, o CMS fora derruba a
 * página inicial inteira no generate.
 */
export class FallbackSiteContentRepository implements SiteContentRepository {
  constructor(
    private readonly primario: SiteContentRepository,
    private readonly reserva: SiteContentRepository,
  ) {}

  getProfile(locale: string): Promise<SiteProfile> {
    return comFallback(
      `getSiteProfile(${locale})`,
      () => this.primario.getProfile(locale),
      () => this.reserva.getProfile(locale),
    )
  }

  listPrinciples(locale: string): Promise<readonly Principle[]> {
    return comFallback(
      `listPrinciples(${locale})`,
      () => this.primario.listPrinciples(locale),
      () => this.reserva.listPrinciples(locale),
    )
  }

  listExperience(locale: string): Promise<readonly ExperienceStack[]> {
    return comFallback(
      `listExperience(${locale})`,
      () => this.primario.listExperience(locale),
      () => this.reserva.listExperience(locale),
    )
  }

  listAttitudes(locale: string): Promise<readonly Attitude[]> {
    return comFallback(
      `listAttitudes(${locale})`,
      () => this.primario.listAttitudes(locale),
      () => this.reserva.listAttitudes(locale),
    )
  }
}

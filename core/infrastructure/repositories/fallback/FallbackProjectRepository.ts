import type { Project } from '@core/domain/entities/Project'
import type { ProjectQuery, ProjectRepository } from '@core/domain/repositories/ProjectRepository'
import { comFallback } from './withFallback'

/**
 * Decorador de `ProjectRepository`: tenta o CMS e cai nos seeds quando ele
 * falha. Ver `withFallback.ts` para o porquê e para o que *não* aciona
 * fallback.
 *
 * É um decorador e não um `try/catch` dentro do adapter HTTP de propósito:
 * o adapter continua com uma responsabilidade só (falar GraphQL), e a
 * política de resiliência fica num lugar que o container compõe ou não.
 */
export class FallbackProjectRepository implements ProjectRepository {
  constructor(
    private readonly primario: ProjectRepository,
    private readonly reserva: ProjectRepository,
  ) {}

  list(locale: string, query?: ProjectQuery): Promise<readonly Project[]> {
    return comFallback(
      `listProjects(${locale})`,
      () => this.primario.list(locale, query),
      () => this.reserva.list(locale, query),
    )
  }

  findBySlug(slug: string, locale: string): Promise<Project | null> {
    return comFallback(
      `getProject(${slug}, ${locale})`,
      () => this.primario.findBySlug(slug, locale),
      () => this.reserva.findBySlug(slug, locale),
    )
  }
}

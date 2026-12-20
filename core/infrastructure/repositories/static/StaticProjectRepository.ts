import type { Project } from '@core/domain/entities/Project'
import type {
  ProjectQuery,
  ProjectRepository,
} from '@core/domain/repositories/ProjectRepository'
import { renderizarMarkdown } from '@core/infrastructure/content/markdown'
import { projectsData } from '@core/infrastructure/data/projects'

const DEFAULT_LOCALE = 'pt-BR'

/**
 * Mesma normalização dos artigos: seed em markdown, domínio em HTML
 * (ver `core/infrastructure/content/markdown.ts`). Aqui são quatro campos
 * de texto longo — os três blocos da narrativa mais o case completo.
 *
 * `context`/`solution`/`result` são frases únicas no seed; markdown-it as
 * envolve em `<p>`, que é exatamente o que o CMS devolve nesses campos.
 */
const comTextoEmHtml = (project: Project): Project => ({
  ...project,
  context: renderizarMarkdown(project.context),
  solution: renderizarMarkdown(project.solution),
  result: renderizarMarkdown(project.result),
  body: project.body ? renderizarMarkdown(project.body) : undefined,
})

export class StaticProjectRepository implements ProjectRepository {
  async list(locale: string, query?: ProjectQuery): Promise<readonly Project[]> {
    const all = projectsData[locale] ?? projectsData[DEFAULT_LOCALE] ?? []
    let result: readonly Project[] = all

    if (query?.tag) {
      const tag = query.tag.toLowerCase()
      result = result.filter((p) => p.tags.some((t) => t.toLowerCase() === tag))
    }

    const offset = query?.offset ?? 0
    const limit = query?.limit ?? result.length
    return result.slice(offset, offset + limit).map(comTextoEmHtml)
  }

  async findBySlug(slug: string, locale: string): Promise<Project | null> {
    const all = projectsData[locale] ?? projectsData[DEFAULT_LOCALE] ?? []
    const found = all.find((p) => p.slug === slug)
    return found ? comTextoEmHtml(found) : null
  }
}

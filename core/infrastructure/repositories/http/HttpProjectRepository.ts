/**
 * Adapter HTTP para `ProjectRepository` — consome a API GraphQL pública
 * do CMS.
 *
 * - `list(locale, query)`: `projetos(idioma, filtro, pagina, tamanho)`.
 *   Retorna resumos (`ResumoProjetoDto`) — context/solution/result ficam
 *   vazios; abra a página de detalhe via `findBySlug` para carregar o
 *   corpo completo.
 * - `findBySlug(slug, locale)`: `projetoPorSlug(slug, idioma)`.
 */

import type { Project } from '@core/domain/entities/Project'
import type {
  ProjectQuery,
  ProjectRepository,
} from '@core/domain/repositories/ProjectRepository'

import { graphqlRequest, toCmsIdioma } from '../../graphql/client'
import type { PaginaDto, ProjetoDto, ResumoProjetoDto } from '../../graphql/dto'
import { mapearProjeto, mapearResumoProjeto } from '../../graphql/mappers'
import { QUERY_PROJETOS, QUERY_PROJETO_POR_SLUG } from '../../graphql/queries'

export class HttpProjectRepository implements ProjectRepository {
  constructor(private readonly baseUrl: string) {}

  async list(locale: string, query?: ProjectQuery): Promise<readonly Project[]> {
    const tagSlugs = query?.tag ? [query.tag] : []
    const tamanho = Math.min(query?.limit ?? 20, 50)
    const pagina = this.offsetParaPagina(query?.offset ?? 0, tamanho)

    const data = await graphqlRequest<{ projetos: PaginaDto<ResumoProjetoDto> }>(
      { baseUrl: this.baseUrl },
      QUERY_PROJETOS,
      {
        idioma: toCmsIdioma(locale),
        filtro: tagSlugs.length > 0 ? { tagSlugs } : null,
        pagina,
        tamanho,
      },
    )

    return data.projetos.conteudo.map((dto) =>
      mapearResumoProjeto(this.baseUrl, dto),
    )
  }

  async findBySlug(slug: string, locale: string): Promise<Project | null> {
    const data = await graphqlRequest<{ projetoPorSlug: ProjetoDto | null }>(
      { baseUrl: this.baseUrl },
      QUERY_PROJETO_POR_SLUG,
      {
        slug,
        idioma: toCmsIdioma(locale),
      },
    )

    return data.projetoPorSlug
      ? mapearProjeto(this.baseUrl, data.projetoPorSlug)
      : null
  }

  private offsetParaPagina(offset: number, tamanho: number): number {
    if (offset <= 0 || tamanho <= 0) return 0
    return Math.floor(offset / tamanho)
  }
}

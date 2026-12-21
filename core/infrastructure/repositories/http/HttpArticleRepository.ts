/**
 * Adapter HTTP para `ArticleRepository` — consome a API GraphQL pública
 * do CMS (Spring for GraphQL).
 *
 * - `list(locale, query)`: delega em `artigos(idioma, filtro, pagina, tamanho)`.
 *   Os filtros `tag` / `category` do domínio viram `tagSlugs` do schema; o
 *   CMS não modela `category`, então se `query.category` for fornecido ele
 *   é somado à lista de tags (best-effort — o usuário pode filtrar por slug
 *   da categoria se ela existir como tag).
 * - `findBySlug(slug, locale)`: `artigoPorSlug(slug, idioma)` — retorna
 *   `null` quando o CMS devolver `null` (artigo inexistente ou rascunho).
 * - `search(query, locale)`: reutiliza `artigos(...)` com `filtro.busca`.
 *
 * O autor do artigo não vem do schema público (CMS não modela autoria
 * individual — o site é de um único autor). Injetamos o `fullName` via
 * construtor; ele é tipicamente o mesmo valor de `configuracaoSite.nomeCompleto`
 * e é resolvido pelo container antes de instanciar esta classe.
 */

import type { Article } from '@core/domain/entities/Article'
import type {
  ArticleQuery,
  ArticleRepository,
} from '@core/domain/repositories/ArticleRepository'

import { graphqlRequest, toCmsIdioma } from '../../graphql/client'
import type { ArtigoDto, PaginaDto, ResumoArtigoDto } from '../../graphql/dto'
import { mapearArtigo, mapearResumoArtigo } from '../../graphql/mappers'
import {
  QUERY_ARTIGOS,
  QUERY_ARTIGO_POR_SLUG,
} from '../../graphql/queries'

export class HttpArticleRepository implements ArticleRepository {
  /**
   * @param baseUrl URL base do CMS (ex.: `https://cms.danilofernando.dev`).
   * @param authorName Nome completo exibido em `Article.author` (injetado
   *                   pelo container — ver `buildContainer`).
   */
  constructor(
    private readonly baseUrl: string,
    private readonly authorName: string = '',
  ) {}

  async list(locale: string, query?: ArticleQuery): Promise<readonly Article[]> {
    const tagSlugs = this.montarTagSlugs(query)
    const tamanho = Math.min(query?.limit ?? 20, 50)
    const pagina = this.offsetParaPagina(query?.offset ?? 0, tamanho)

    const data = await graphqlRequest<{ artigos: PaginaDto<ResumoArtigoDto> }>(
      { baseUrl: this.baseUrl },
      QUERY_ARTIGOS,
      {
        idioma: toCmsIdioma(locale),
        filtro: tagSlugs.length > 0 ? { tagSlugs } : null,
        pagina,
        tamanho,
      },
    )

    return data.artigos.conteudo.map((dto) =>
      mapearResumoArtigo(this.baseUrl, dto, this.authorName),
    )
  }

  async findBySlug(slug: string, locale: string): Promise<Article | null> {
    const data = await graphqlRequest<{ artigoPorSlug: ArtigoDto | null }>(
      { baseUrl: this.baseUrl },
      QUERY_ARTIGO_POR_SLUG,
      {
        slug,
        idioma: toCmsIdioma(locale),
      },
    )

    return data.artigoPorSlug
      ? mapearArtigo(this.baseUrl, data.artigoPorSlug, this.authorName)
      : null
  }

  async search(query: string, locale: string): Promise<readonly Article[]> {
    const data = await graphqlRequest<{ artigos: PaginaDto<ResumoArtigoDto> }>(
      { baseUrl: this.baseUrl },
      QUERY_ARTIGOS,
      {
        idioma: toCmsIdioma(locale),
        filtro: { busca: query },
        pagina: 0,
        tamanho: 50,
      },
    )

    return data.artigos.conteudo.map((dto) =>
      mapearResumoArtigo(this.baseUrl, dto, this.authorName),
    )
  }

  private montarTagSlugs(query: ArticleQuery | undefined): string[] {
    const slugs: string[] = []
    if (query?.tag) slugs.push(query.tag)
    // CMS nao tem "category" — empurramos como tag a mais (AND).
    // Se o site passar a exigir categoria real, convem criar uma tag
    // dedicada com o slug da categoria.
    if (query?.category) slugs.push(query.category)
    return slugs
  }

  /**
   * Converte o `offset` do contrato do domínio para o índice 0-based de
   * página do GraphQL. Quando `offset` não é múltiplo exato de `tamanho`,
   * faz floor — o CMS não suporta offset arbitrário.
   */
  private offsetParaPagina(offset: number, tamanho: number): number {
    if (offset <= 0 || tamanho <= 0) return 0
    return Math.floor(offset / tamanho)
  }
}

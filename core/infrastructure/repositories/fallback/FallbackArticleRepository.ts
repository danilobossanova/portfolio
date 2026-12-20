import type { Article } from '@core/domain/entities/Article'
import type { ArticleQuery, ArticleRepository } from '@core/domain/repositories/ArticleRepository'
import { comFallback } from './withFallback'

/** Mesma política do `FallbackProjectRepository`, para artigos. */
export class FallbackArticleRepository implements ArticleRepository {
  constructor(
    private readonly primario: ArticleRepository,
    private readonly reserva: ArticleRepository,
  ) {}

  list(locale: string, query?: ArticleQuery): Promise<readonly Article[]> {
    return comFallback(
      `listArticles(${locale})`,
      () => this.primario.list(locale, query),
      () => this.reserva.list(locale, query),
    )
  }

  findBySlug(slug: string, locale: string): Promise<Article | null> {
    return comFallback(
      `getArticle(${slug}, ${locale})`,
      () => this.primario.findBySlug(slug, locale),
      () => this.reserva.findBySlug(slug, locale),
    )
  }

  search(query: string, locale: string): Promise<readonly Article[]> {
    return comFallback(
      `searchArticles(${locale})`,
      () => this.primario.search(query, locale),
      () => this.reserva.search(query, locale),
    )
  }
}

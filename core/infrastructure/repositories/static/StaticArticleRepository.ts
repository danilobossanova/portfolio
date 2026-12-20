import type { Article } from '@core/domain/entities/Article'
import type {
  ArticleQuery,
  ArticleRepository,
} from '@core/domain/repositories/ArticleRepository'
import { renderizarMarkdown } from '@core/infrastructure/content/markdown'
import { articlesData } from '@core/infrastructure/data/articles'

const DEFAULT_LOCALE = 'pt-BR'

const normalize = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

/**
 * Os seeds guardam o corpo em markdown; o contrato do domínio é HTML
 * (ver `core/infrastructure/content/markdown.ts`). A conversão acontece na
 * saída do adapter — filtro e busca rodam antes, sobre o markdown cru, que
 * é mais limpo que o HTML para casar texto (sem `<p>`, `<strong>` e afins
 * poluindo o termo procurado).
 */
const comCorpoEmHtml = (article: Article): Article => ({
  ...article,
  body: renderizarMarkdown(article.body),
})

export class StaticArticleRepository implements ArticleRepository {
  async list(locale: string, query?: ArticleQuery): Promise<readonly Article[]> {
    const all = articlesData[locale] ?? articlesData[DEFAULT_LOCALE] ?? []
    let result: readonly Article[] = [...all].sort((a, b) =>
      b.publishedAt.localeCompare(a.publishedAt),
    )

    if (query?.tag) {
      const tag = query.tag.toLowerCase()
      result = result.filter((a) => a.tags.some((t) => t.toLowerCase() === tag))
    }
    if (query?.category) {
      const category = query.category.toLowerCase()
      result = result.filter((a) => a.category.toLowerCase() === category)
    }

    const offset = query?.offset ?? 0
    const limit = query?.limit ?? result.length
    return result.slice(offset, offset + limit).map(comCorpoEmHtml)
  }

  async findBySlug(slug: string, locale: string): Promise<Article | null> {
    const all = articlesData[locale] ?? articlesData[DEFAULT_LOCALE] ?? []
    const found = all.find((a) => a.slug === slug)
    return found ? comCorpoEmHtml(found) : null
  }

  async search(query: string, locale: string): Promise<readonly Article[]> {
    const needle = normalize(query)
    if (!needle) return []
    const all = articlesData[locale] ?? articlesData[DEFAULT_LOCALE] ?? []
    return all
      .filter((a) => {
        const haystack = normalize(
          [a.title, a.excerpt, a.category, a.body, a.tags.join(' ')].join(' '),
        )
        return haystack.includes(needle)
      })
      .map(comCorpoEmHtml)
  }
}

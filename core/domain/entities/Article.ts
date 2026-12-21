/**
 * Domain entity — Article (blog post).
 */
export interface Article {
  readonly slug: string
  readonly title: string
  readonly excerpt: string
  readonly category: string
  readonly tags: readonly string[]
  readonly readTimeMinutes: number
  readonly publishedAt: string // ISO 8601
  readonly coverImage?: string
  /**
   * Corpo do artigo em **HTML sanitizado**, pronto para renderizar.
   *
   * O domínio não carrega formato: é a infraestrutura que normaliza as duas
   * origens para cá — o markdown dos seeds é convertido no adapter, e o HTML
   * do CMS passa direto. Quem renderiza recebe sempre a mesma coisa.
   */
  readonly body: string
  readonly author: string
}

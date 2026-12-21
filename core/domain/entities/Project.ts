/**
 * Domain entity — Project (Case Study).
 * Pure TypeScript: no Vue, no Nuxt, no framework leakage.
 *
 * Campos de texto longo (`context`, `solution`, `result`, `body`) vêm em
 * **HTML sanitizado**, pronto para renderizar. O domínio não carrega formato:
 * a infraestrutura normaliza markdown (seeds) e HTML (CMS) para cá.
 */
export interface Project {
  readonly slug: string
  readonly title: string
  readonly summary: string
  readonly tags: readonly string[]
  readonly context: string
  readonly solution: string
  readonly result: string
  readonly stack: readonly string[]
  readonly coverImage: string
  readonly publishedAt: string // ISO 8601
  /** Case completo da página de detalhe. Ausente quando não há versão longa. */
  readonly body?: string
  readonly metrics?: readonly ProjectMetric[]
}

export interface ProjectMetric {
  readonly label: string
  readonly value: string
}

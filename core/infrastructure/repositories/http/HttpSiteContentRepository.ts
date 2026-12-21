/**
 * Adapter HTTP para `SiteContentRepository`.
 *
 * No CMS Spring, o conteúdo da home é servido por uma única query
 * agregada (`paginaInicial(idioma)`) — uma ida e volta por idioma traz
 * tudo o que a home precisa. Dados de "brand" (nome, headline, avatar)
 * ficam em `configuracaoSite(idioma)`, que é uma segunda query.
 *
 * Este adapter faz **no máximo duas** requisições, combina os resultados
 * e memoiza por idioma enquanto a instância viver — suficiente para o
 * ciclo de vida do prerender SSG do Nuxt (uma execução por rota).
 */

import type { Attitude } from '@core/domain/entities/Attitude'
import type { ExperienceStack } from '@core/domain/entities/Experience'
import type { Principle } from '@core/domain/entities/Principle'
import type { SiteProfile } from '@core/domain/entities/SiteProfile'
import type { SiteContentRepository } from '@core/domain/repositories/SiteContentRepository'

import { graphqlRequest, toCmsIdioma } from '../../graphql/client'
import type { ConfiguracaoSiteDto, PaginaInicialDto } from '../../graphql/dto'
import {
  extrairBlocosHome,
  mapearSiteProfile,
} from '../../graphql/mappers'
import {
  QUERY_CONFIGURACAO_SITE,
  QUERY_PAGINA_INICIAL,
} from '../../graphql/queries'

interface PaginaInicialCache {
  readonly paginaInicial: PaginaInicialDto
  readonly configuracaoSite: ConfiguracaoSiteDto
}

export class HttpSiteContentRepository implements SiteContentRepository {
  /** Cache por locale resolvido na instância (TTL = vida do container). */
  private readonly cache = new Map<string, Promise<PaginaInicialCache>>()

  constructor(private readonly baseUrl: string) {}

  async getProfile(locale: string): Promise<SiteProfile> {
    const { paginaInicial, configuracaoSite } = await this.carregar(locale)
    return mapearSiteProfile(
      this.baseUrl,
      configuracaoSite,
      paginaInicial.hero,
      paginaInicial.manifesto,
      paginaInicial.contato,
    )
  }

  async listPrinciples(locale: string): Promise<readonly Principle[]> {
    const { paginaInicial } = await this.carregar(locale)
    return extrairBlocosHome(paginaInicial).principios
  }

  async listExperience(locale: string): Promise<readonly ExperienceStack[]> {
    const { paginaInicial } = await this.carregar(locale)
    return extrairBlocosHome(paginaInicial).experiencia
  }

  async listAttitudes(locale: string): Promise<readonly Attitude[]> {
    const { paginaInicial } = await this.carregar(locale)
    return extrairBlocosHome(paginaInicial).atitudes
  }

  /**
   * Dispara `paginaInicial(idioma)` e `configuracaoSite(idioma)` em
   * paralelo e memoiza o resultado por `locale` na instância. Usa
   * cache de `Promise` para deduplicar chamadas concorrentes (ex.: várias
   * composables pedindo a home ao mesmo tempo durante o prerender).
   */
  private carregar(locale: string): Promise<PaginaInicialCache> {
    const cached = this.cache.get(locale)
    if (cached) return cached

    const idioma = toCmsIdioma(locale)
    const promise = Promise.all([
      graphqlRequest<{ paginaInicial: PaginaInicialDto }>(
        { baseUrl: this.baseUrl },
        QUERY_PAGINA_INICIAL,
        { idioma },
      ),
      graphqlRequest<{ configuracaoSite: ConfiguracaoSiteDto }>(
        { baseUrl: this.baseUrl },
        QUERY_CONFIGURACAO_SITE,
        { idioma },
      ),
    ]).then(([pi, cs]) => ({
      paginaInicial: pi.paginaInicial,
      configuracaoSite: cs.configuracaoSite,
    }))

    this.cache.set(locale, promise)
    // Se der ruim, limpa para não grudar falha no cache.
    promise.catch(() => this.cache.delete(locale))
    return promise
  }
}

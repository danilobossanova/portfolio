/**
 * Conversão DTO (shape do CMS GraphQL) → entidade de domínio.
 *
 * Em Clean Architecture, o domínio não pode conhecer o transporte — por
 * isso esses mappers vivem em infrastructure. Decisões de mapeamento
 * (ex.: como extrair parágrafos do manifesto, como resolver `author` do
 * artigo) ficam documentadas aqui no ponto de decisão.
 */

import type { Article } from '@core/domain/entities/Article'
import type { Project, ProjectMetric } from '@core/domain/entities/Project'
import type { Principle } from '@core/domain/entities/Principle'
import type { Attitude } from '@core/domain/entities/Attitude'
import type { ExperienceStack } from '@core/domain/entities/Experience'
import type { SiteProfile, SocialLink } from '@core/domain/entities/SiteProfile'

import type {
  ArtigoDto,
  ConfiguracaoSiteDto,
  DestaqueProjetoDto,
  GrupoFerramentaDto,
  ItemAtitudeDto,
  LinkContatoDto,
  MidiaDto,
  PaginaInicialDto,
  PrincipioDto,
  ProjetoDto,
  ResumoArtigoDto,
  ResumoProjetoDto,
  SecaoContatoDto,
  SecaoManifestoDto,
  TagDto,
} from './dto'

// -------------------------------------------------------------------------
// Utilidades internas
// -------------------------------------------------------------------------

function mapearTags(tags: readonly TagDto[]): readonly string[] {
  return tags.map((t) => t.nome)
}

function urlCapa(midia: MidiaDto | null | undefined): string {
  return midia?.url ?? ''
}

function urlCapaOpt(midia: MidiaDto | null | undefined): string | undefined {
  return midia?.url ?? undefined
}

/** Recorta `2026-04-19T12:34:56Z` para `2026-04-19`. */
function dataIso(instant: string | null | undefined): string {
  if (!instant) return ''
  const i = instant.indexOf('T')
  return i > 0 ? instant.slice(0, i) : instant
}

/**
 * Quebra um HTML de parágrafos (`<p>a</p><p>b</p>`) em lista de textos
 * sem tags. O CMS só sanitiza inline tags dentro do Manifesto — <p> é
 * a única estrutura de bloco esperada nesse contexto.
 */
export function quebrarManifestoEmParagrafos(html: string): readonly string[] {
  if (!html) return []
  return html
    .split(/<\/p\s*>/i)
    .map((fragmento) => fragmento.replace(/<[^>]+>/g, '').trim())
    .filter((texto) => texto.length > 0)
}

/**
 * Mapeia o slug de ícone do CMS (CatalogoIconesRedeSocial) para o `kind`
 * aceito pelo domínio. Ícones fora do conjunto conhecido caem em
 * `'website'` para não violar a union type.
 */
export function mapearKindSocial(icone: string | null): SocialLink['kind'] {
  const slug = (icone ?? '').toLowerCase()
  if (slug.includes('linkedin')) return 'linkedin'
  if (slug.includes('github')) return 'github'
  if (slug.includes('twitter') || slug === 'x') return 'twitter'
  if (slug.includes('envelope') || slug === 'email' || slug === 'mail') return 'email'
  return 'website'
}

// -------------------------------------------------------------------------
// Article / Project
// -------------------------------------------------------------------------

/**
 * Constrói um `Article` a partir do resumo retornado por `artigos(...)`.
 * O corpo (`body`) fica vazio — carregue a versão completa via
 * `artigoPorSlug` quando o usuário abrir o post.
 *
 * - `category`: CMS não tem esse campo; usamos a primeira tag como
 *   aproximação (fallback para string vazia).
 * - `author`: não vem do CMS; o consumidor pode sobrescrever a partir
 *   do SiteProfile.
 */
export function mapearResumoArtigo(dto: ResumoArtigoDto, author: string): Article {
  return {
    slug: dto.slug,
    title: dto.titulo,
    excerpt: dto.resumo,
    category: dto.tags[0]?.nome ?? '',
    tags: mapearTags(dto.tags),
    readTimeMinutes: dto.minutosLeitura,
    publishedAt: dataIso(dto.publicadoEm),
    coverImage: urlCapaOpt(dto.midiaCapa),
    body: '',
    author,
  }
}

export function mapearArtigo(dto: ArtigoDto, author: string): Article {
  return {
    slug: dto.slug,
    title: dto.titulo,
    excerpt: dto.resumo,
    category: dto.tags[0]?.nome ?? '',
    tags: mapearTags(dto.tags),
    readTimeMinutes: dto.minutosLeitura,
    publishedAt: dataIso(dto.publicadoEm),
    coverImage: urlCapaOpt(dto.midiaCapa),
    body: dto.conteudoHtml,
    author,
  }
}

export function mapearResumoProjeto(dto: ResumoProjetoDto): Project {
  return {
    slug: dto.slug,
    title: dto.titulo,
    summary: dto.resumo,
    tags: mapearTags(dto.tags),
    context: '',
    solution: '',
    result: '',
    stack: dto.stack,
    coverImage: urlCapa(dto.midiaCapa),
    publishedAt: '',
  }
}

export function mapearProjeto(dto: ProjetoDto): Project {
  const metrics: readonly ProjectMetric[] = dto.destaques.map(
    (d: DestaqueProjetoDto) => ({ label: d.rotulo, value: d.valor }),
  )
  return {
    slug: dto.slug,
    title: dto.titulo,
    summary: dto.resumo,
    tags: mapearTags(dto.tags),
    context: dto.contextoHtml,
    solution: dto.solucaoHtml,
    result: dto.resultadoHtml,
    stack: dto.stack,
    coverImage: urlCapa(dto.midiaCapa),
    publishedAt: dataIso(dto.atualizadoEm),
    body: undefined,
    metrics,
  }
}

// -------------------------------------------------------------------------
// Home — seções agrupadas em paginaInicial
// -------------------------------------------------------------------------

export function mapearPrincipio(dto: PrincipioDto): Principle {
  return {
    id: dto.id,
    title: dto.titulo,
    description: dto.corpo,
    icon: dto.icone ?? '',
  }
}

export function mapearAtitude(dto: ItemAtitudeDto): Attitude {
  return {
    id: dto.id,
    name: dto.texto,
    icon: dto.icone ?? '',
  }
}

export function mapearGrupoFerramenta(dto: GrupoFerramentaDto): ExperienceStack {
  return {
    id: dto.id,
    title: dto.nome,
    items: dto.itens.map((i) => ({
      name: i.nome,
      level: i.nivelDominioRotulo ?? '',
    })),
  }
}

function mapearLinkSocial(dto: LinkContatoDto): SocialLink {
  return {
    kind: mapearKindSocial(dto.icone),
    label: dto.rotulo,
    href: dto.url,
  }
}

/**
 * Monta o `SiteProfile` combinando dados do `configuracaoSite(idioma)`
 * (brand, nome, headline, avatar) com o `paginaInicial(idioma)` (manifesto,
 * imagem de manifesto, introdução de contato, links sociais).
 */
export function mapearSiteProfile(
  config: ConfiguracaoSiteDto,
  manifesto: SecaoManifestoDto,
  contato: SecaoContatoDto,
): SiteProfile {
  return {
    brandName: config.nomeSite,
    fullName: config.nomeCompleto,
    headline: config.headline ?? '',
    manifesto: quebrarManifestoEmParagrafos(manifesto.corpoHtml),
    contactIntro: quebrarManifestoEmParagrafos(contato.corpoHtml).join(' ') || '',
    avatar: urlCapaOpt(config.avatar),
    manifestoImage: urlCapaOpt(manifesto.imagem),
    social: contato.links.map(mapearLinkSocial),
  }
}

/**
 * Conveniência: extrai os quatro blocos que `HttpSiteContentRepository`
 * entrega a partir de uma única chamada `paginaInicial`.
 */
export function extrairBlocosHome(pi: PaginaInicialDto): {
  principios: readonly Principle[]
  atitudes: readonly Attitude[]
  experiencia: readonly ExperienceStack[]
} {
  return {
    principios: pi.principios.map(mapearPrincipio),
    atitudes: pi.atitudes.map(mapearAtitude),
    experiencia: pi.gruposFerramenta.map(mapearGrupoFerramenta),
  }
}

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
  SecaoHeroDto,
  SecaoManifestoDto,
  TagDto,
} from './dto'
import { urlDeLinkSegura, urlDeMidiaSegura } from '../content/safeUrl'
import { sanitizarHtml } from '../content/sanitizeHtml'

/**
 * Retrato de reserva, servido do próprio site.
 *
 * O CMS pode responder certinho e mesmo assim não trazer `hero.imagem` --
 * resposta vazia é resposta válida, então os decoradores de `fallback/` não
 * entram (eles só reagem a erro). Sem isto o `v-if` do HeroSection escondia
 * o `<img>` e o hero ficava com um buraco no lugar da foto.
 *
 * Só vale para o caminho HTTP: o seed estático já carrega o seu retrato.
 */
export const RETRATO_DE_RESERVA = '/images/profile/danilo-stack-3.webp'

/**
 * Imagem de reserva do Ferramental, servida do próprio site.
 *
 * Aqui não é "o CMS pode não mandar": o schema do CMS não modela essa
 * imagem de jeito nenhum (sondei `ferramental`, `secaoFerramental` e
 * `gruposFerramenta.imagem` — todos `FieldUndefined`). Sem reserva, a
 * seção perdia a coluna da direita e esticava para as 12 colunas.
 */
export const FERRAMENTAL_DE_RESERVA = '/images/profile/danilo-ferramental.webp'

// -------------------------------------------------------------------------
// Utilidades internas
// -------------------------------------------------------------------------

function mapearTags(tags: readonly TagDto[]): readonly string[] {
  return tags.map((t) => t.nome)
}

/**
 * O CMS devolve URL de mídia relativa à sua própria origem
 * (`/midia/2026/04/arquivo.webp`). Servida como está, o browser resolveria
 * contra a origem do *site*, não a do CMS, e a imagem quebraria. Por isso
 * toda mídia passa por aqui com a base do CMS.
 *
 * URLs já absolutas (http/https, protocol-relative ou data:) passam intactas,
 * para o dia em que o CMS servir mídia de um CDN.
 */
export function resolverUrlMidia(
  baseUrl: string,
  midia: MidiaDto | null | undefined,
): string | undefined {
  const url = midia?.url
  if (!url) return undefined
  /**
   * Esquema primeiro, resolução depois. Invertido, um `javascript:...` não
   * casaria com o teste de absoluta e seria tratado como caminho relativo,
   * saindo daqui prefixado com a base — inofensivo por acidente, não por
   * projeto. O CMS é confiável por contrato, não por garantia.
   */
  const segura = urlDeMidiaSegura(url)
  if (!segura) return undefined
  if (/^(https?:)?\/\//i.test(segura) || segura.startsWith('data:')) return segura
  const base = baseUrl.replace(/\/$/, '')
  return `${base}${segura.startsWith('/') ? '' : '/'}${segura}`
}

function urlCapa(baseUrl: string, midia: MidiaDto | null | undefined): string {
  return resolverUrlMidia(baseUrl, midia) ?? ''
}

function urlCapaOpt(baseUrl: string, midia: MidiaDto | null | undefined): string | undefined {
  return resolverUrlMidia(baseUrl, midia)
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
export function mapearResumoArtigo(baseUrl: string, dto: ResumoArtigoDto, author: string): Article {
  return {
    slug: dto.slug,
    title: dto.titulo,
    excerpt: dto.resumo,
    category: dto.tags[0]?.nome ?? '',
    tags: mapearTags(dto.tags),
    readTimeMinutes: dto.minutosLeitura,
    publishedAt: dataIso(dto.publicadoEm),
    coverImage: urlCapaOpt(baseUrl, dto.midiaCapa),
    body: '',
    author,
  }
}

/**
 * Versão completa do artigo (`artigoPorSlug`).
 *
 * `conteudoHtml` entra direto em `Article.body`: o contrato do domínio para
 * texto longo é HTML, e é o CMS que sanitiza na escrita. Este é o ponto de
 * confiança — se um dia o corpo puder vir de fonte não confiável, é aqui que
 * entra o DOMPurify, não no componente que renderiza.
 */
export function mapearArtigo(baseUrl: string, dto: ArtigoDto, author: string): Article {
  return {
    slug: dto.slug,
    title: dto.titulo,
    excerpt: dto.resumo,
    category: dto.tags[0]?.nome ?? '',
    tags: mapearTags(dto.tags),
    readTimeMinutes: dto.minutosLeitura,
    publishedAt: dataIso(dto.publicadoEm),
    coverImage: urlCapaOpt(baseUrl, dto.midiaCapa),
    body: sanitizarHtml(dto.conteudoHtml),
    author,
  }
}

export function mapearResumoProjeto(baseUrl: string, dto: ResumoProjetoDto): Project {
  return {
    slug: dto.slug,
    title: dto.titulo,
    summary: dto.resumo,
    tags: mapearTags(dto.tags),
    context: '',
    solution: '',
    result: '',
    stack: dto.stack,
    coverImage: urlCapa(baseUrl, dto.midiaCapa),
    publishedAt: '',
  }
}

export function mapearProjeto(baseUrl: string, dto: ProjetoDto): Project {
  const metrics: readonly ProjectMetric[] = dto.destaques.map((d: DestaqueProjetoDto) => ({
    label: d.rotulo,
    value: d.valor,
  }))
  return {
    slug: dto.slug,
    title: dto.titulo,
    summary: dto.resumo,
    tags: mapearTags(dto.tags),
    context: sanitizarHtml(dto.contextoHtml),
    solution: sanitizarHtml(dto.solucaoHtml),
    result: sanitizarHtml(dto.resultadoHtml),
    stack: dto.stack,
    coverImage: urlCapa(baseUrl, dto.midiaCapa),
    publishedAt: dataIso(dto.atualizadoEm),
    /**
     * O schema do CMS não modela um corpo longo para projetos — só os três
     * blocos acima. A página de detalhe trata a ausência e mostra apenas os
     * cards de contexto/solução/resultado.
     */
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

/**
 * Converte um link de contato do CMS, ou devolve `undefined` quando a URL
 * cadastrada não é segura para `href` — o template joga esse valor direto
 * num `<a>`, então um `javascript:` ali viraria XSS armazenado no HTML
 * estático. Link descartado some da página; link válido não muda.
 */
function mapearLinkSocial(dto: LinkContatoDto): SocialLink | undefined {
  const href = urlDeLinkSegura(dto.url)
  if (!href) return undefined
  return {
    kind: mapearKindSocial(dto.icone),
    label: dto.rotulo,
    href,
  }
}

/**
 * Monta o `SiteProfile` combinando dados do `configuracaoSite(idioma)`
 * (brand, nome, headline) com o `paginaInicial(idioma)` (retrato do hero,
 * manifesto, imagem de manifesto, introdução de contato, links sociais).
 *
 * Sobre o retrato: o retrato da home é `hero.imagem`, não
 * `configuracaoSite.avatar`. O `avatar` existe no schema mas é o ícone de
 * marca do site, e no CMS está vazio — lê-lo aqui deixava o hero sem foto
 * mesmo com a imagem cadastrada. Mantemos `config.avatar` como fallback
 * para não perder nada caso só ele esteja preenchido.
 */
export function mapearSiteProfile(
  baseUrl: string,
  config: ConfiguracaoSiteDto,
  hero: SecaoHeroDto,
  manifesto: SecaoManifestoDto,
  contato: SecaoContatoDto,
): SiteProfile {
  return {
    brandName: config.nomeSite,
    fullName: config.nomeCompleto,
    headline: config.headline ?? '',
    manifesto: quebrarManifestoEmParagrafos(manifesto.corpoHtml),
    contactIntro: quebrarManifestoEmParagrafos(contato.corpoHtml).join(' ') || '',
    avatar:
      urlCapaOpt(baseUrl, hero.imagem) ?? urlCapaOpt(baseUrl, config.avatar) ?? RETRATO_DE_RESERVA,
    manifestoImage: urlCapaOpt(baseUrl, manifesto.imagem),
    /**
     * O schema do CMS não modela a imagem do Ferramental — só `hero.imagem`
     * e `manifesto.imagem` existem. Até o CMS ganhar o campo, serve a
     * imagem local em vez de deixar a seção sem a coluna da direita.
     */
    toolkitImage: FERRAMENTAL_DE_RESERVA,
    social: contato.links
      .map(mapearLinkSocial)
      .filter((link): link is SocialLink => link !== undefined),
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

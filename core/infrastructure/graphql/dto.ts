/**
 * DTOs espelhando o payload GraphQL do CMS. Apenas os campos que as
 * queries pedem — se o schema do backend evoluir, esse arquivo é o único
 * ponto de atualização no lado do cliente.
 *
 * Nomes em português porque são tipos de fronteira: representam
 * exatamente o shape de rede. A conversão para a nomenclatura inglesa do
 * domínio acontece em `mappers.ts`.
 */

export interface MidiaDto {
  readonly url: string
  readonly textoAlternativo?: string | null
  readonly nomeArquivo?: string | null
}

export interface TagDto {
  readonly nome: string
  readonly slug: string
}

export interface ResumoArtigoDto {
  readonly id: string
  readonly slug: string
  readonly titulo: string
  readonly resumo: string
  readonly minutosLeitura: number
  readonly publicadoEm: string | null
  readonly destaque?: boolean
  readonly midiaCapa: MidiaDto | null
  readonly tags: readonly TagDto[]
}

export interface ArtigoDto extends ResumoArtigoDto {
  readonly conteudoHtml: string
  readonly atualizadoEm: string
  readonly seoTitulo: string | null
  readonly seoDescricao: string | null
}

export interface ResumoProjetoDto {
  readonly id: string
  readonly slug: string
  readonly titulo: string
  readonly resumo: string
  readonly categoria: string | null
  readonly ordemExibicao: number
  readonly destaque?: boolean
  readonly stack: readonly string[]
  readonly midiaCapa: MidiaDto | null
  readonly tags: readonly TagDto[]
}

export interface DestaqueProjetoDto {
  readonly rotulo: string
  readonly valor: string
}

export interface ProjetoDto {
  readonly id: string
  readonly slug: string
  readonly titulo: string
  readonly resumo: string
  readonly categoria: string | null
  readonly contextoHtml: string
  readonly solucaoHtml: string
  readonly resultadoHtml: string
  readonly stack: readonly string[]
  readonly destaques: readonly DestaqueProjetoDto[]
  readonly atualizadoEm: string
  readonly midiaCapa: MidiaDto | null
  readonly midiaDocumentacao: MidiaDto | null
  readonly tags: readonly TagDto[]
}

export interface PaginaDto<T> {
  readonly conteudo: readonly T[]
  readonly pagina: number
  readonly tamanho: number
  readonly totalElementos: number
  readonly totalPaginas: number
  readonly primeira: boolean
  readonly ultima: boolean
}

export interface SecaoHeroDto {
  readonly titulo: string | null
  readonly subtitulo: string | null
  readonly ctaPrimarioRotulo: string | null
  readonly ctaPrimarioUrl: string | null
  readonly ctaSecundarioRotulo: string | null
  readonly ctaSecundarioUrl: string | null
  readonly imagem: MidiaDto | null
}

export interface SecaoManifestoDto {
  readonly titulo: string | null
  readonly corpoHtml: string
  readonly imagem: MidiaDto | null
}

export interface PrincipioDto {
  readonly id: string
  readonly titulo: string
  readonly corpo: string
  readonly icone: string | null
  readonly ordemExibicao: number
}

export interface ItemFerramentaDto {
  readonly id: string
  readonly nome: string
  readonly nivelDominio: string | null
  readonly nivelDominioRotulo: string | null
  readonly ordemExibicao: number
}

export interface GrupoFerramentaDto {
  readonly id: string
  readonly nome: string
  readonly ordemExibicao: number
  readonly itens: readonly ItemFerramentaDto[]
}

export interface ItemAtitudeDto {
  readonly id: string
  readonly texto: string
  readonly icone: string | null
  readonly ordemExibicao: number
}

export interface SecaoEscritaDto {
  readonly titulo: string | null
  readonly textoIntroducao: string | null
  readonly artigosDestaque: readonly ResumoArtigoDto[]
}

export interface LinkContatoDto {
  readonly id: string
  readonly rotulo: string
  readonly url: string
  readonly icone: string | null
  readonly ordemExibicao: number
}

export interface SecaoContatoDto {
  readonly titulo: string | null
  readonly corpoHtml: string
  readonly links: readonly LinkContatoDto[]
}

export interface PaginaInicialDto {
  readonly idioma: 'PT_BR' | 'EN'
  readonly hero: SecaoHeroDto
  readonly manifesto: SecaoManifestoDto
  readonly principios: readonly PrincipioDto[]
  readonly gruposFerramenta: readonly GrupoFerramentaDto[]
  readonly atitudes: readonly ItemAtitudeDto[]
  readonly escrita: SecaoEscritaDto
  readonly contato: SecaoContatoDto
  readonly projetosDestaque: readonly ResumoProjetoDto[]
}

export interface ConfiguracaoSiteDto {
  readonly idioma: 'PT_BR' | 'EN'
  readonly nomeSite: string
  readonly nomeCompleto: string
  readonly headline: string | null
  readonly metaDescricao: string | null
  readonly googleAnalyticsId: string | null
  readonly avatar: MidiaDto | null
  readonly ogImagem: MidiaDto | null
}

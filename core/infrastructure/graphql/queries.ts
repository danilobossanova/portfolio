/**
 * GraphQL queries consumed pelo site público.
 *
 * Mantidas como constantes de string (sem `gql` tag — evita dependência de
 * biblioteca). Cada query declara apenas os campos que o domínio precisa;
 * campos extras do schema do CMS (ex.: `backendStorage`, `seoTitulo`) ficam
 * fora para reduzir o payload.
 *
 * O shape retornado por cada query é tipado em `dto.ts` para que os
 * mappers possam converter com segurança para as entidades do domínio.
 */

export const QUERY_PAGINA_INICIAL = /* GraphQL */ `
  query PaginaInicial($idioma: Idioma!) {
    paginaInicial(idioma: $idioma) {
      idioma
      hero {
        titulo
        subtitulo
        ctaPrimarioRotulo
        ctaPrimarioUrl
        ctaSecundarioRotulo
        ctaSecundarioUrl
        imagem {
          url
          textoAlternativo
        }
      }
      manifesto {
        titulo
        corpoHtml
        imagem {
          url
          textoAlternativo
        }
      }
      principios {
        id
        titulo
        corpo
        icone
        ordemExibicao
      }
      gruposFerramenta {
        id
        nome
        ordemExibicao
        itens {
          id
          nome
          nivelDominio
          nivelDominioRotulo
          ordemExibicao
        }
      }
      atitudes {
        id
        texto
        icone
        ordemExibicao
      }
      escrita {
        titulo
        textoIntroducao
        artigosDestaque {
          id
          slug
          titulo
          resumo
          minutosLeitura
          publicadoEm
          midiaCapa {
            url
            textoAlternativo
          }
          tags {
            nome
            slug
          }
        }
      }
      contato {
        titulo
        corpoHtml
        links {
          id
          rotulo
          url
          icone
          ordemExibicao
        }
      }
      projetosDestaque {
        id
        slug
        titulo
        resumo
        categoria
        ordemExibicao
        stack
        midiaCapa {
          url
          textoAlternativo
        }
        tags {
          nome
          slug
        }
      }
    }
  }
`

export const QUERY_CONFIGURACAO_SITE = /* GraphQL */ `
  query ConfiguracaoSite($idioma: Idioma!) {
    configuracaoSite(idioma: $idioma) {
      idioma
      nomeSite
      nomeCompleto
      headline
      metaDescricao
      googleAnalyticsId
      avatar {
        url
        textoAlternativo
      }
      ogImagem {
        url
        textoAlternativo
      }
    }
  }
`

export const QUERY_ARTIGOS = /* GraphQL */ `
  query Artigos(
    $idioma: Idioma!
    $filtro: FiltroArtigo
    $pagina: Int
    $tamanho: Int
  ) {
    artigos(idioma: $idioma, filtro: $filtro, pagina: $pagina, tamanho: $tamanho) {
      conteudo {
        id
        slug
        titulo
        resumo
        minutosLeitura
        publicadoEm
        destaque
        midiaCapa {
          url
          textoAlternativo
        }
        tags {
          nome
          slug
        }
      }
      pagina
      tamanho
      totalElementos
      totalPaginas
      primeira
      ultima
    }
  }
`

export const QUERY_ARTIGO_POR_SLUG = /* GraphQL */ `
  query ArtigoPorSlug($slug: String!, $idioma: Idioma!) {
    artigoPorSlug(slug: $slug, idioma: $idioma) {
      id
      slug
      titulo
      resumo
      conteudoHtml
      minutosLeitura
      publicadoEm
      atualizadoEm
      seoTitulo
      seoDescricao
      midiaCapa {
        url
        textoAlternativo
      }
      tags {
        nome
        slug
      }
    }
  }
`

export const QUERY_PROJETOS = /* GraphQL */ `
  query Projetos(
    $idioma: Idioma!
    $filtro: FiltroProjeto
    $pagina: Int
    $tamanho: Int
  ) {
    projetos(idioma: $idioma, filtro: $filtro, pagina: $pagina, tamanho: $tamanho) {
      conteudo {
        id
        slug
        titulo
        resumo
        categoria
        ordemExibicao
        destaque
        stack
        midiaCapa {
          url
          textoAlternativo
        }
        tags {
          nome
          slug
        }
      }
      pagina
      tamanho
      totalElementos
      totalPaginas
      primeira
      ultima
    }
  }
`

export const QUERY_PROJETO_POR_SLUG = /* GraphQL */ `
  query ProjetoPorSlug($slug: String!, $idioma: Idioma!) {
    projetoPorSlug(slug: $slug, idioma: $idioma) {
      id
      slug
      titulo
      resumo
      categoria
      contextoHtml
      solucaoHtml
      resultadoHtml
      stack
      destaques {
        rotulo
        valor
      }
      atualizadoEm
      midiaCapa {
        url
        textoAlternativo
      }
      midiaDocumentacao {
        url
        nomeArquivo
      }
      tags {
        nome
        slug
      }
    }
  }
`

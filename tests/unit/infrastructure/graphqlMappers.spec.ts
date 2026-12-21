import { describe, it, expect } from 'vitest'

import {
  extrairBlocosHome,
  resolverUrlMidia,
  mapearArtigo,
  mapearAtitude,
  mapearGrupoFerramenta,
  mapearKindSocial,
  mapearPrincipio,
  mapearProjeto,
  mapearResumoArtigo,
  mapearResumoProjeto,
  mapearSiteProfile,
  quebrarManifestoEmParagrafos,
  RETRATO_DE_RESERVA,
  FERRAMENTAL_DE_RESERVA,
} from '@core/infrastructure/graphql/mappers'
import type {
  ArtigoDto,
  ConfiguracaoSiteDto,
  GrupoFerramentaDto,
  ItemAtitudeDto,
  PaginaInicialDto,
  PrincipioDto,
  ProjetoDto,
  ResumoArtigoDto,
  ResumoProjetoDto,
  SecaoContatoDto,
  SecaoHeroDto,
  SecaoManifestoDto,
} from '@core/infrastructure/graphql/dto'

/** Base do CMS usada nos testes — mídia relativa resolve contra ela. */
const BASE = 'https://cms.test'

describe('quebrarManifestoEmParagrafos', () => {
  it('divide HTML multi-<p> em array de textos sem tags', () => {
    const html = '<p>Primeiro <strong>texto</strong></p><p>Segundo bloco.</p>'
    expect(quebrarManifestoEmParagrafos(html)).toEqual(['Primeiro texto', 'Segundo bloco.'])
  })

  it('retorna array vazio para string vazia', () => {
    expect(quebrarManifestoEmParagrafos('')).toEqual([])
  })

  it('descarta fragmentos sem conteudo textual', () => {
    expect(quebrarManifestoEmParagrafos('<p> </p><p>Ok</p><p></p>')).toEqual(['Ok'])
  })
})

describe('mapearKindSocial', () => {
  it('resolve slugs conhecidos para kind de SocialLink', () => {
    expect(mapearKindSocial('linkedin')).toBe('linkedin')
    expect(mapearKindSocial('github')).toBe('github')
    expect(mapearKindSocial('twitter-x')).toBe('twitter')
    expect(mapearKindSocial('x')).toBe('twitter')
    expect(mapearKindSocial('envelope')).toBe('email')
  })

  it('cai em "website" para desconhecidos ou null', () => {
    expect(mapearKindSocial(null)).toBe('website')
    expect(mapearKindSocial('rss')).toBe('website')
  })
})

describe('mapearResumoArtigo', () => {
  const dto: ResumoArtigoDto = {
    id: '1',
    slug: 'meu-artigo',
    titulo: 'Meu artigo',
    resumo: 'Resumo curto.',
    minutosLeitura: 7,
    publicadoEm: '2026-04-19T12:00:00Z',
    destaque: true,
    midiaCapa: { url: 'https://cdn/capa.jpg', textoAlternativo: 'Capa' },
    tags: [
      { nome: 'Arquitetura', slug: 'arquitetura' },
      { nome: 'Clean Code', slug: 'clean-code' },
    ],
  }

  it('usa primeira tag como category e recorta data ISO', () => {
    const article = mapearResumoArtigo(BASE, dto, 'Danilo Fernando')
    expect(article.slug).toBe('meu-artigo')
    expect(article.title).toBe('Meu artigo')
    expect(article.excerpt).toBe('Resumo curto.')
    expect(article.category).toBe('Arquitetura')
    expect(article.tags).toEqual(['Arquitetura', 'Clean Code'])
    expect(article.publishedAt).toBe('2026-04-19')
    expect(article.coverImage).toBe('https://cdn/capa.jpg')
    expect(article.body).toBe('')
    expect(article.author).toBe('Danilo Fernando')
  })

  it('tolera ausencia de capa e publicadoEm', () => {
    const article = mapearResumoArtigo(
      BASE,
      { ...dto, midiaCapa: null, publicadoEm: null, tags: [] },
      '',
    )
    expect(article.coverImage).toBeUndefined()
    expect(article.publishedAt).toBe('')
    expect(article.category).toBe('')
    expect(article.author).toBe('')
  })
})

describe('mapearArtigo', () => {
  it('preenche body com conteudoHtml e preserva metadados', () => {
    const dto: ArtigoDto = {
      id: '1',
      slug: 'a',
      titulo: 'A',
      resumo: 'r',
      conteudoHtml: '<p>corpo</p>',
      minutosLeitura: 3,
      publicadoEm: '2026-01-01T00:00:00Z',
      atualizadoEm: '2026-01-02T00:00:00Z',
      seoTitulo: null,
      seoDescricao: null,
      midiaCapa: null,
      tags: [],
    }
    const a = mapearArtigo(BASE, dto, 'Autor')
    expect(a.body).toBe('<p>corpo</p>')
    expect(a.publishedAt).toBe('2026-01-01')
  })
})

describe('mapearResumoProjeto / mapearProjeto', () => {
  const resumoDto: ResumoProjetoDto = {
    id: '10',
    slug: 'caso',
    titulo: 'Caso',
    resumo: 'Resumo',
    categoria: 'Fintech',
    ordemExibicao: 0,
    destaque: false,
    stack: ['Java', 'Spring'],
    midiaCapa: { url: 'https://cdn/p.jpg', textoAlternativo: null },
    tags: [{ nome: 'Event-Driven', slug: 'event-driven' }],
  }

  it('mapeia resumo ignorando context/solution/result', () => {
    const p = mapearResumoProjeto(BASE, resumoDto)
    expect(p.slug).toBe('caso')
    expect(p.context).toBe('')
    expect(p.solution).toBe('')
    expect(p.result).toBe('')
    expect(p.stack).toEqual(['Java', 'Spring'])
    expect(p.coverImage).toBe('https://cdn/p.jpg')
    expect(p.tags).toEqual(['Event-Driven'])
  })

  it('mapeia projeto completo convertendo destaques em metrics', () => {
    const dto: ProjetoDto = {
      id: '10',
      slug: 'caso',
      titulo: 'Caso',
      resumo: 'Resumo',
      categoria: 'Fintech',
      contextoHtml: '<p>ctx</p>',
      solucaoHtml: '<p>sol</p>',
      resultadoHtml: '<p>res</p>',
      stack: ['Java'],
      destaques: [
        { rotulo: 'Latencia', valor: '-40%' },
        { rotulo: 'Custo', valor: '-20%' },
      ],
      atualizadoEm: '2026-04-19T15:00:00Z',
      midiaCapa: { url: 'https://cdn/p.jpg', textoAlternativo: null },
      midiaDocumentacao: null,
      tags: [],
    }
    const p = mapearProjeto(BASE, dto)
    expect(p.context).toBe('<p>ctx</p>')
    expect(p.solution).toBe('<p>sol</p>')
    expect(p.result).toBe('<p>res</p>')
    expect(p.metrics).toEqual([
      { label: 'Latencia', value: '-40%' },
      { label: 'Custo', value: '-20%' },
    ])
    expect(p.publishedAt).toBe('2026-04-19')
  })
})

describe('mapeadores de home', () => {
  it('mapeia principio, atitude e grupo de ferramenta', () => {
    const principio: PrincipioDto = {
      id: '1',
      titulo: 'Simplicidade',
      corpo: 'Menos e mais.',
      icone: 'panels-top-left',
      ordemExibicao: 0,
    }
    expect(mapearPrincipio(principio)).toEqual({
      id: '1',
      title: 'Simplicidade',
      description: 'Menos e mais.',
      icon: 'panels-top-left',
    })

    const atitude: ItemAtitudeDto = {
      id: '2',
      texto: 'Buscar o root cause.',
      icone: 'search',
      ordemExibicao: 0,
    }
    expect(mapearAtitude(atitude)).toEqual({
      id: '2',
      name: 'Buscar o root cause.',
      icon: 'search',
    })

    const grupo: GrupoFerramentaDto = {
      id: '3',
      nome: 'Backend',
      ordemExibicao: 0,
      itens: [
        {
          id: '31',
          nome: 'Spring Boot',
          nivelDominio: 'SENIOR',
          nivelDominioRotulo: 'SENIOR',
          ordemExibicao: 0,
        },
        {
          id: '32',
          nome: 'Quarkus',
          nivelDominio: null,
          nivelDominioRotulo: null,
          ordemExibicao: 1,
        },
      ],
    }
    expect(mapearGrupoFerramenta(grupo)).toEqual({
      id: '3',
      title: 'Backend',
      items: [
        { name: 'Spring Boot', level: 'SENIOR' },
        { name: 'Quarkus', level: '' },
      ],
    })
  })
})

describe('mapearSiteProfile', () => {
  it('aglutina configuracao + manifesto + contato em um SiteProfile', () => {
    const config: ConfiguracaoSiteDto = {
      idioma: 'PT_BR',
      nomeSite: 'Danilo',
      nomeCompleto: 'Danilo Fernando',
      headline: 'Software bem construido.',
      metaDescricao: null,
      googleAnalyticsId: 'G-XX',
      avatar: { url: '/avatar.webp', textoAlternativo: null },
      ogImagem: null,
    }
    const manifesto: SecaoManifestoDto = {
      titulo: 'Manifesto',
      corpoHtml: '<p>Primeiro paragrafo.</p><p>Segundo paragrafo.</p>',
      imagem: { url: '/manifesto.webp', textoAlternativo: null },
    }
    const contato: SecaoContatoDto = {
      titulo: 'Contato',
      corpoHtml: '<p>Me chame no LinkedIn.</p>',
      links: [
        {
          id: '1',
          rotulo: 'LinkedIn',
          url: 'https://linkedin.com/in/x',
          icone: 'linkedin',
          ordemExibicao: 0,
        },
      ],
    }

    const hero: SecaoHeroDto = {
      titulo: null,
      subtitulo: null,
      ctaPrimarioRotulo: null,
      ctaPrimarioUrl: null,
      ctaSecundarioRotulo: null,
      ctaSecundarioUrl: null,
      imagem: { url: '/midia/hero.webp', textoAlternativo: 'Retrato' },
    }

    const profile = mapearSiteProfile(BASE, config, hero, manifesto, contato)
    expect(profile.brandName).toBe('Danilo')
    expect(profile.fullName).toBe('Danilo Fernando')
    expect(profile.headline).toBe('Software bem construido.')
    expect(profile.manifesto).toEqual(['Primeiro paragrafo.', 'Segundo paragrafo.'])
    expect(profile.contactIntro).toBe('Me chame no LinkedIn.')
    // O retrato vem de hero.imagem, nao de configuracaoSite.avatar.
    expect(profile.avatar).toBe('https://cms.test/midia/hero.webp')
    expect(profile.manifestoImage).toBe('https://cms.test/manifesto.webp')
    expect(profile.social).toEqual([
      {
        kind: 'linkedin',
        label: 'LinkedIn',
        href: 'https://linkedin.com/in/x',
      },
    ])
  })
})

describe('resolverUrlMidia', () => {
  it('resolve URL relativa do CMS contra a base', () => {
    expect(resolverUrlMidia(BASE, { url: '/midia/2026/04/foto.webp' })).toBe(
      'https://cms.test/midia/2026/04/foto.webp',
    )
  })

  it('acrescenta a barra quando a URL nao comeca com uma', () => {
    expect(resolverUrlMidia(BASE, { url: 'midia/foto.webp' })).toBe(
      'https://cms.test/midia/foto.webp',
    )
  })

  it('ignora barra final sobrando na base', () => {
    expect(resolverUrlMidia('https://cms.test/', { url: '/midia/foto.webp' })).toBe(
      'https://cms.test/midia/foto.webp',
    )
  })

  it('preserva URLs ja absolutas (CDN futuro)', () => {
    expect(resolverUrlMidia(BASE, { url: 'https://cdn.exemplo.com/foto.webp' })).toBe(
      'https://cdn.exemplo.com/foto.webp',
    )
    expect(resolverUrlMidia(BASE, { url: '//cdn.exemplo.com/f.webp' })).toBe(
      '//cdn.exemplo.com/f.webp',
    )
    expect(resolverUrlMidia(BASE, { url: 'data:image/webp;base64,AA' })).toBe(
      'data:image/webp;base64,AA',
    )
  })

  it('devolve undefined para midia ausente ou vazia', () => {
    expect(resolverUrlMidia(BASE, null)).toBeUndefined()
    expect(resolverUrlMidia(BASE, undefined)).toBeUndefined()
    expect(resolverUrlMidia(BASE, { url: '' })).toBeUndefined()
  })
})

describe('mapearSiteProfile — origem do retrato', () => {
  const config: ConfiguracaoSiteDto = {
    idioma: 'PT_BR',
    nomeSite: 'Danilo',
    nomeCompleto: 'Danilo Fernando',
    headline: null,
    metaDescricao: null,
    googleAnalyticsId: null,
    avatar: null,
    ogImagem: null,
  }
  const heroSemImagem: SecaoHeroDto = {
    titulo: null,
    subtitulo: null,
    ctaPrimarioRotulo: null,
    ctaPrimarioUrl: null,
    ctaSecundarioRotulo: null,
    ctaSecundarioUrl: null,
    imagem: null,
  }
  const manifesto: SecaoManifestoDto = {
    titulo: null,
    corpoHtml: '',
    imagem: null,
  }
  const contato: SecaoContatoDto = { titulo: null, corpoHtml: '', links: [] }

  it('prefere hero.imagem ao avatar da configuracao', () => {
    const profile = mapearSiteProfile(
      BASE,
      { ...config, avatar: { url: '/marca.webp' } },
      { ...heroSemImagem, imagem: { url: '/retrato.webp' } },
      manifesto,
      contato,
    )
    expect(profile.avatar).toBe('https://cms.test/retrato.webp')
  })

  it('cai no avatar da configuracao quando o hero nao tem imagem', () => {
    const profile = mapearSiteProfile(
      BASE,
      { ...config, avatar: { url: '/marca.webp' } },
      heroSemImagem,
      manifesto,
      contato,
    )
    expect(profile.avatar).toBe('https://cms.test/marca.webp')
  })

  it('cai no retrato local quando nenhuma das duas existe', () => {
    // Resposta valida do CMS sem imagem nao aciona os decoradores de
    // fallback (so erro aciona), entao sem isto o hero ficava sem foto.
    const profile = mapearSiteProfile(BASE, config, heroSemImagem, manifesto, contato)
    expect(profile.avatar).toBe(RETRATO_DE_RESERVA)
    expect(profile.avatar).toBe('/images/profile/danilo-stack-3.webp')
  })

  it('nao usa a reserva quando o CMS manda o retrato', () => {
    const profile = mapearSiteProfile(
      BASE,
      config,
      { ...heroSemImagem, imagem: { url: '/midia/retrato.webp' } },
      manifesto,
      contato,
    )
    expect(profile.avatar).toBe('https://cms.test/midia/retrato.webp')
  })

  it('serve a imagem local do Ferramental — o CMS nao modela esse campo', () => {
    const profile = mapearSiteProfile(BASE, config, heroSemImagem, manifesto, contato)
    expect(profile.toolkitImage).toBe(FERRAMENTAL_DE_RESERVA)
    expect(profile.toolkitImage).toBe('/images/profile/danilo-ferramental.webp')
  })
})

describe('extrairBlocosHome', () => {
  it('mapeia principios, atitudes e experiencia da paginaInicial', () => {
    const pi = {
      idioma: 'PT_BR',
      hero: {
        titulo: null,
        subtitulo: null,
        ctaPrimarioRotulo: null,
        ctaPrimarioUrl: null,
        ctaSecundarioRotulo: null,
        ctaSecundarioUrl: null,
        imagem: null,
      },
      manifesto: { titulo: null, corpoHtml: '', imagem: null },
      principios: [{ id: '1', titulo: 't', corpo: 'c', icone: null, ordemExibicao: 0 }],
      gruposFerramenta: [
        {
          id: '2',
          nome: 'g',
          ordemExibicao: 0,
          itens: [],
        },
      ],
      atitudes: [{ id: '3', texto: 'a', icone: null, ordemExibicao: 0 }],
      escrita: {
        titulo: null,
        textoIntroducao: null,
        artigosDestaque: [],
      },
      contato: { titulo: null, corpoHtml: '', links: [] },
      projetosDestaque: [],
    } as unknown as PaginaInicialDto

    const blocos = extrairBlocosHome(pi)
    expect(blocos.principios).toHaveLength(1)
    expect(blocos.atitudes).toHaveLength(1)
    expect(blocos.experiencia).toHaveLength(1)
  })
})
describe('mappers — defesa contra conteúdo malicioso do CMS', () => {
  const config: ConfiguracaoSiteDto = {
    idioma: 'PT_BR',
    nomeSite: 'Danilo',
    nomeCompleto: 'Danilo Fernando',
    headline: null,
    metaDescricao: null,
    googleAnalyticsId: null,
    avatar: null,
    ogImagem: null,
  }
  const hero: SecaoHeroDto = {
    titulo: null,
    subtitulo: null,
    ctaPrimarioRotulo: null,
    ctaPrimarioUrl: null,
    ctaSecundarioRotulo: null,
    ctaSecundarioUrl: null,
    imagem: null,
  }
  const manifesto: SecaoManifestoDto = {
    titulo: null,
    corpoHtml: '<p>manifesto</p>',
    imagem: null,
  }

  it('descarta link social com javascript: e mantem os validos', () => {
    // O template joga href direto num <a>. Um javascript: cadastrado no
    // CMS viraria XSS assado no HTML estatico, servido a todo visitante.
    const contato: SecaoContatoDto = {
      titulo: null,
      corpoHtml: '<p>fale comigo</p>',
      links: [
        {
          id: '1',
          rotulo: 'GitHub',
          url: 'https://github.com/x',
          icone: 'github',
          ordemExibicao: 1,
        },
        {
          id: '2',
          rotulo: 'Malicioso',
          url: 'javascript:alert(document.cookie)',
          icone: null,
          ordemExibicao: 2,
        },
      ],
    }
    const perfil = mapearSiteProfile(BASE, config, hero, manifesto, contato)
    expect(perfil.social).toHaveLength(1)
    expect(perfil.social[0]?.href).toBe('https://github.com/x')
  })

  it('limpa o corpo do artigo antes de virar entidade', () => {
    const dto: ArtigoDto = {
      id: '1',
      slug: 'a',
      titulo: 'A',
      resumo: 'r',
      conteudoHtml: '<p>legitimo</p><script>alert(1)</script><img src=x onerror="alert(2)">',
      minutosLeitura: 3,
      publicadoEm: '2026-01-01T00:00:00Z',
      atualizadoEm: '2026-01-02T00:00:00Z',
      seoTitulo: null,
      seoDescricao: null,
      midiaCapa: null,
      tags: [],
    }
    const artigo = mapearArtigo(BASE, dto, 'Danilo Fernando')
    expect(artigo.body).toContain('legitimo')
    expect(artigo.body).not.toContain('script')
    expect(artigo.body).not.toContain('onerror')
  })

  it('limpa os blocos de narrativa do projeto', () => {
    const dto: ProjetoDto = {
      id: '10',
      slug: 'caso',
      titulo: 'Caso',
      resumo: 'Resumo',
      categoria: null,
      contextoHtml: '<p>ctx</p><script>alert(1)</script>',
      solucaoHtml: '<p onclick="alert(2)">sol</p>',
      resultadoHtml: '<iframe src="https://evil.test"></iframe><p>res</p>',
      stack: [],
      destaques: [],
      atualizadoEm: '2026-01-02T00:00:00Z',
      midiaCapa: null,
      midiaDocumentacao: null,
      tags: [],
    }
    const projeto = mapearProjeto(BASE, dto)
    expect(projeto.context).not.toContain('script')
    expect(projeto.solution).not.toContain('onclick')
    expect(projeto.result).not.toContain('iframe')
    expect(projeto.result).toContain('res')
  })

  it('recusa midia com esquema perigoso', () => {
    expect(resolverUrlMidia(BASE, { url: 'javascript:alert(1)' })).toBeUndefined()
    expect(resolverUrlMidia(BASE, { url: 'data:text/html,<script>x</script>' })).toBeUndefined()
    expect(resolverUrlMidia(BASE, { url: 'https://cdn.test/x.webp' })).toBe(
      'https://cdn.test/x.webp',
    )
  })
})

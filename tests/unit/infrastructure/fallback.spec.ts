import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { Article } from '@core/domain/entities/Article'
import type { Project } from '@core/domain/entities/Project'
import type { SiteProfile } from '@core/domain/entities/SiteProfile'
import type { ArticleRepository } from '@core/domain/repositories/ArticleRepository'
import type { ProjectRepository } from '@core/domain/repositories/ProjectRepository'
import type { SiteContentRepository } from '@core/domain/repositories/SiteContentRepository'
import { FallbackArticleRepository } from '@core/infrastructure/repositories/fallback/FallbackArticleRepository'
import { FallbackProjectRepository } from '@core/infrastructure/repositories/fallback/FallbackProjectRepository'
import { FallbackSiteContentRepository } from '@core/infrastructure/repositories/fallback/FallbackSiteContentRepository'
import { totalDeQuedas, zerarQuedas } from '@core/infrastructure/repositories/fallback/withFallback'

const projetoDoCms = { slug: 'do-cms' } as Project
const projetoDoSeed = { slug: 'do-seed' } as Project
const artigoDoSeed = { slug: 'artigo-do-seed' } as Article
const perfilDoSeed = { brandName: 'seed' } as SiteProfile

const FORA_DO_AR = new Error('CMS GraphQL responded HTTP 503')

let avisos: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  zerarQuedas()
  avisos = vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  avisos.mockRestore()
})

describe('FallbackProjectRepository', () => {
  it('serve o CMS quando ele responde, sem tocar no seed', async () => {
    const seed = { list: vi.fn(), findBySlug: vi.fn() } as unknown as ProjectRepository
    const cms: ProjectRepository = {
      list: vi.fn().mockResolvedValue([projetoDoCms]),
      findBySlug: vi.fn(),
    }
    const repo = new FallbackProjectRepository(cms, seed)

    expect(await repo.list('pt-BR')).toEqual([projetoDoCms])
    expect(seed.list).not.toHaveBeenCalled()
    expect(totalDeQuedas()).toBe(0)
  })

  it('cai no seed quando o CMS lanca, e avisa no log', async () => {
    const seed: ProjectRepository = {
      list: vi.fn().mockResolvedValue([projetoDoSeed]),
      findBySlug: vi.fn(),
    }
    const cms: ProjectRepository = {
      list: vi.fn().mockRejectedValue(FORA_DO_AR),
      findBySlug: vi.fn(),
    }
    const repo = new FallbackProjectRepository(cms, seed)

    expect(await repo.list('pt-BR')).toEqual([projetoDoSeed])
    expect(totalDeQuedas()).toBe(1)
    // O aviso tem que nomear a operacao e o motivo: um build que caiu no
    // seed publica conteudo antigo, e isso nao pode passar despercebido.
    const mensagem = String(avisos.mock.calls[0]?.[0])
    expect(mensagem).toContain('FALLBACK')
    expect(mensagem).toContain('listProjects(pt-BR)')
    expect(mensagem).toContain('HTTP 503')
  })

  it('repassa a query para as duas pontas', async () => {
    const seed: ProjectRepository = {
      list: vi.fn().mockResolvedValue([]),
      findBySlug: vi.fn(),
    }
    const cms: ProjectRepository = {
      list: vi.fn().mockRejectedValue(FORA_DO_AR),
      findBySlug: vi.fn(),
    }
    await new FallbackProjectRepository(cms, seed).list('en', { tag: 'fintech' })
    expect(cms.list).toHaveBeenCalledWith('en', { tag: 'fintech' })
    expect(seed.list).toHaveBeenCalledWith('en', { tag: 'fintech' })
  })

  it('NAO cai no seed quando o CMS devolve lista vazia', async () => {
    // Nenhum projeto cadastrado e uma resposta legitima, nao uma falha.
    // Servir o seed aqui mostraria cases que o CMS nao tem.
    const seed = { list: vi.fn(), findBySlug: vi.fn() } as unknown as ProjectRepository
    const cms: ProjectRepository = {
      list: vi.fn().mockResolvedValue([]),
      findBySlug: vi.fn(),
    }
    expect(await new FallbackProjectRepository(cms, seed).list('pt-BR')).toEqual([])
    expect(seed.list).not.toHaveBeenCalled()
    expect(totalDeQuedas()).toBe(0)
  })

  it('NAO cai no seed quando o slug nao existe no CMS', async () => {
    // null e "nao existe" e tem que continuar virando 404. Servir o seed
    // inventaria uma pagina que o CMS nao publica.
    const seed = { list: vi.fn(), findBySlug: vi.fn() } as unknown as ProjectRepository
    const cms: ProjectRepository = {
      list: vi.fn(),
      findBySlug: vi.fn().mockResolvedValue(null),
    }
    expect(await new FallbackProjectRepository(cms, seed).findBySlug('x', 'pt-BR')).toBeNull()
    expect(seed.findBySlug).not.toHaveBeenCalled()
  })
})

describe('FallbackArticleRepository', () => {
  it('cobre list, findBySlug e search', async () => {
    const seed: ArticleRepository = {
      list: vi.fn().mockResolvedValue([artigoDoSeed]),
      findBySlug: vi.fn().mockResolvedValue(artigoDoSeed),
      search: vi.fn().mockResolvedValue([artigoDoSeed]),
    }
    const cms: ArticleRepository = {
      list: vi.fn().mockRejectedValue(FORA_DO_AR),
      findBySlug: vi.fn().mockRejectedValue(FORA_DO_AR),
      search: vi.fn().mockRejectedValue(FORA_DO_AR),
    }
    const repo = new FallbackArticleRepository(cms, seed)

    expect(await repo.list('pt-BR')).toEqual([artigoDoSeed])
    expect(await repo.findBySlug('s', 'pt-BR')).toEqual(artigoDoSeed)
    expect(await repo.search('termo', 'pt-BR')).toEqual([artigoDoSeed])
    expect(totalDeQuedas()).toBe(3)
  })
})

describe('FallbackSiteContentRepository', () => {
  it('cobre os quatro metodos do conteudo do site', async () => {
    const seed: SiteContentRepository = {
      getProfile: vi.fn().mockResolvedValue(perfilDoSeed),
      listPrinciples: vi.fn().mockResolvedValue([]),
      listExperience: vi.fn().mockResolvedValue([]),
      listAttitudes: vi.fn().mockResolvedValue([]),
    }
    const cms: SiteContentRepository = {
      getProfile: vi.fn().mockRejectedValue(FORA_DO_AR),
      listPrinciples: vi.fn().mockRejectedValue(FORA_DO_AR),
      listExperience: vi.fn().mockRejectedValue(FORA_DO_AR),
      listAttitudes: vi.fn().mockRejectedValue(FORA_DO_AR),
    }
    const repo = new FallbackSiteContentRepository(cms, seed)

    expect(await repo.getProfile('pt-BR')).toEqual(perfilDoSeed)
    await repo.listPrinciples('pt-BR')
    await repo.listExperience('pt-BR')
    await repo.listAttitudes('pt-BR')
    expect(totalDeQuedas()).toBe(4)
  })

  it('propaga o erro se o seed tambem falhar', async () => {
    // Sem rede de segurança para a rede de segurança: se nem o seed
    // responde, algo esta muito errado e o build tem que parar.
    const seed: SiteContentRepository = {
      getProfile: vi.fn().mockRejectedValue(new Error('seed quebrado')),
      listPrinciples: vi.fn(),
      listExperience: vi.fn(),
      listAttitudes: vi.fn(),
    }
    const cms: SiteContentRepository = {
      getProfile: vi.fn().mockRejectedValue(FORA_DO_AR),
      listPrinciples: vi.fn(),
      listExperience: vi.fn(),
      listAttitudes: vi.fn(),
    }
    await expect(new FallbackSiteContentRepository(cms, seed).getProfile('pt-BR')).rejects.toThrow(
      'seed quebrado',
    )
  })
})

import {
  Layers,
  Network,
  Code2,
  Scale,
  MessageSquare,
  TrendingUp,
  ShieldCheck,
  Users,
  ClipboardList,
  BarChart3,
  Compass,
  Server,
  Database,
  Globe,
  GitFork,
  Mail,
  Linkedin,
  Github,
  Twitter,
  FileText,
  Layout,
  Brain,
  PanelsTopLeft,
  Share2,
} from 'lucide-vue-next'
import type { Component } from 'vue'

/**
 * Domain data carries `icon` as a plain string; only this layer knows about
 * lucide. Legacy keys (Layout, FileText, Brain) stay mapped so older seed
 * data — and any CMS entry not yet migrated — keeps rendering.
 */
const ICON_MAP: Record<string, Component> = {
  // Principles
  Layers,
  Network,
  Code2,
  Scale,
  MessageSquare,
  TrendingUp,
  // Attitudes
  ShieldCheck,
  Users,
  ClipboardList,
  BarChart3,
  Compass,
  // Toolkit stacks
  Server,
  Database,
  Globe,
  GitFork,
  // Social
  Mail,
  Linkedin,
  Github,
  Twitter,
  // Legacy aliases
  Layout,
  FileText,
  Brain,
  // Nomes lucide que o CMS usa hoje no catálogo de ícones
  PanelsTopLeft,
  Share2,
}

/**
 * O CMS guarda o ícone no slug kebab-case do lucide (`panels-top-left`,
 * `share-2`, `file-text`), enquanto os seeds estáticos usam o nome do
 * componente em PascalCase (`PanelsTopLeft`). Normalizamos para PascalCase
 * para que as duas origens caiam na mesma chave do mapa.
 *
 * `share-2` -> `Share2`: o dígito vira sufixo direto, sem capitalizar.
 * Slugs de uma palavra só (`brain`) também passam por aqui — sem isso eles
 * nunca bateriam com `Brain` e cairiam todos no ícone de fallback.
 */
function normalizarNomeIcone(name: string): string {
  return name
    .split('-')
    .map((parte) => (/^\d+$/.test(parte) ? parte : parte.charAt(0).toUpperCase() + parte.slice(1)))
    .join('')
}

/**
 * Busca própria do objeto, não herdada.
 *
 * `ICON_MAP[name]` com um objeto literal também enxerga o prototype: um
 * ícone chamado `constructor` ou `toString` cadastrado no CMS devolveria uma
 * função em vez de `undefined`, e o `<component :is>` tentaria renderizá-la
 * como componente funcional. Nunca é o ícone que se queria; é só estrago.
 */
function doMapa(mapa: Record<string, Component>, chave: string): Component | undefined {
  return Object.prototype.hasOwnProperty.call(mapa, chave) ? mapa[chave] : undefined
}

/** Resolve an icon name (pure string in the domain) to a concrete Vue component. */
export const useIcon = (name: string): Component =>
  doMapa(ICON_MAP, name) ?? doMapa(ICON_MAP, normalizarNomeIcone(name)) ?? Layers

/**
 * Icon for a toolkit stack, keyed by the stack's domain id. Falls back to a
 * generic node icon so an unknown stack from the CMS still renders.
 */
const STACK_ICON_MAP: Record<string, Component> = {
  backend: Server,
  architecture: GitFork,
  'data-infra': Database,
  'frontend-other': Globe,
}

export const useStackIcon = (stackId: string): Component =>
  doMapa(STACK_ICON_MAP, stackId) ?? Network

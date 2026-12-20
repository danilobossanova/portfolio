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
}

/** Resolve an icon name (pure string in the domain) to a concrete Vue component. */
export const useIcon = (name: string): Component => ICON_MAP[name] ?? Layers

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

export const useStackIcon = (stackId: string): Component => STACK_ICON_MAP[stackId] ?? Network

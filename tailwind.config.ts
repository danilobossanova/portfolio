import type { Config } from 'tailwindcss'

/**
 * Helper that expands a CSS custom property defined as an RGB triplet
 * ("255 255 255") into a Tailwind color that supports alpha modifiers
 * (e.g. `bg-primary/40`).
 */
const withOpacity = (variable: string) => `rgb(var(${variable}) / <alpha-value>)`

export default <Partial<Config>>{
  darkMode: 'class',
  // The `.dark` class is applied on <html> at runtime by @nuxtjs/color-mode,
  // so Tailwind's content scanner never sees it. Without this safelist it
  // would tree-shake our custom .dark { --color-* } rules.
  safelist: ['dark'],
  content: [
    './components/**/*.{vue,js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './plugins/**/*.{js,ts}',
    './app.vue',
    './error.vue',
    './composables/**/*.{js,ts}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Jost', 'sans-serif'],
        headline: ['Jost', 'sans-serif'],
        body: ['Open Sans', 'sans-serif'],
        label: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        // Surfaces
        surface: withOpacity('--color-surface'),
        'surface-subtle': withOpacity('--color-surface-subtle'),
        'surface-card': withOpacity('--color-surface-card'),
        'on-surface': withOpacity('--color-on-surface'),
        'on-surface-muted': withOpacity('--color-on-surface-muted'),
        'outline-subtle': withOpacity('--color-outline-subtle'),

        // Primary — terracotta
        primary: withOpacity('--color-primary'),
        'primary-bright': withOpacity('--color-primary-bright'),
        'primary-soft': withOpacity('--color-primary-soft'),
        'on-primary-soft': withOpacity('--color-on-primary-soft'),
        'on-primary': withOpacity('--color-on-primary'),

        // Secondary — green
        secondary: withOpacity('--color-secondary'),
        'secondary-soft': withOpacity('--color-secondary-soft'),
        'on-secondary-soft': withOpacity('--color-on-secondary-soft'),

        // Tertiary — violet
        tertiary: withOpacity('--color-tertiary'),
        'tertiary-soft': withOpacity('--color-tertiary-soft'),
        'on-tertiary-soft': withOpacity('--color-on-tertiary-soft'),

        // Hero brand chips
        'badge-quarkus': withOpacity('--color-badge-quarkus'),
        'badge-spring': withOpacity('--color-badge-spring'),
        'badge-oracle': withOpacity('--color-badge-oracle'),
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        float: 'var(--shadow-float)',
      },
      maxWidth: {
        prose: '68ch',
      },
    },
  },
  plugins: [],
}

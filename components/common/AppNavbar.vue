<script setup lang="ts">
import { Menu, X, Sun, Moon, Search } from 'lucide-vue-next'
import { useI18n, useLocalePath } from '#imports'
import LocaleSwitcher from './LocaleSwitcher.vue'

const { t } = useI18n()
const localePath = useLocalePath()
const { data: profile } = useSiteProfile()

/*
 * Solid and sticky rather than fixed + translucent: the previous navbar let
 * high-contrast content ghost through its backdrop blur, and `fixed` forced
 * every page to reserve top padding. Sticky keeps the header in flow.
 */

// Theme is driven by @nuxtjs/color-mode: it injects a synchronous
// pre-hydration script that sets html.dark from the stored preference,
// so SSR output and the client agree on first paint (no FOUC, no
// hydration mismatch on the theme-dependent class).
const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const toggleTheme = () => {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}
/*
 * The accessible name is deliberately state-independent. A label that reads
 * "switch to dark" is prerendered into the static HTML, and Vue keeps the
 * server's attribute on hydration mismatch — so a state-dependent name is
 * wrong for every visitor whose theme differs from the build-time default.
 * The icon conveys the state and lives in <ClientOnly>, which does re-render.
 */

const brandInitial = computed(() => (profile.value?.brandName ?? '').trim().charAt(0) || 'D')

const isMenuOpen = ref(false)

const navLinks = computed(() => [
  { name: t('nav.home'), to: localePath('/'), exact: true },
  { name: t('nav.writing'), to: localePath('/artigos'), exact: false },
  { name: t('nav.projects'), to: localePath('/projetos'), exact: false },
  { name: t('nav.contact'), to: localePath('/contato'), exact: false },
])

// Close the mobile sheet whenever navigation actually happens.
const route = useRoute()
watch(() => route.fullPath, () => (isMenuOpen.value = false))
</script>

<template>
  <header
    class="sticky top-0 z-40 bg-surface border-b border-outline-subtle transition-colors duration-200"
  >
    <div
      class="max-w-7xl mx-auto px-6 lg:px-10 h-20 flex items-center justify-between gap-4"
    >
      <NuxtLink
        :to="localePath('/')"
        class="flex items-center gap-3 whitespace-nowrap shrink-0 rounded-full"
      >
        <span
          class="w-9 h-9 rounded-full bg-primary text-on-primary font-display text-[18px] font-semibold flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          {{ brandInitial }}
        </span>
        <span
          class="font-display text-[20px] sm:text-[22px] font-semibold tracking-[-0.2px] text-on-surface"
        >
          {{ profile?.brandName }}
        </span>
      </NuxtLink>

      <!-- Desktop navigation -->
      <nav :aria-label="t('common.mainNav')" class="hidden md:flex items-center gap-7">
        <NuxtLink
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          :exact-active-class="link.exact ? 'text-primary' : ''"
          :active-class="link.exact ? '' : 'text-primary'"
          class="font-headline text-[15px] font-semibold whitespace-nowrap shrink-0 text-on-surface hover:text-primary transition-colors duration-150"
        >
          {{ link.name }}
        </NuxtLink>
      </nav>

      <div class="flex items-center gap-2.5 shrink-0">
        <NuxtLink
          :to="localePath('/busca')"
          class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-subtle border border-outline-subtle text-on-surface hover:border-primary hover:text-primary transition-colors duration-150 shrink-0"
          :aria-label="t('nav.search')"
        >
          <Search :size="18" aria-hidden="true" />
        </NuxtLink>

        <LocaleSwitcher class="hidden sm:inline-flex" />

        <button
          type="button"
          class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-subtle border border-outline-subtle text-on-surface hover:border-primary hover:text-primary transition-colors duration-150 shrink-0"
          :aria-label="t('common.toggleTheme')"
          :title="t('common.toggleTheme')"
          @click="toggleTheme"
        >
          <ClientOnly>
            <Sun v-if="isDark" :size="18" aria-hidden="true" />
            <Moon v-else :size="18" aria-hidden="true" />
            <template #fallback>
              <div class="w-[18px] h-[18px]" aria-hidden="true" />
            </template>
          </ClientOnly>
        </button>

        <NuxtLink
          :to="localePath('/contato')"
          class="hidden lg:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-primary text-on-primary font-headline text-[15px] font-semibold whitespace-nowrap shrink-0 hover:bg-on-primary-soft transition-colors duration-150"
        >
          {{ t('common.talkToMe') }}
        </NuxtLink>

        <button
          type="button"
          class="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-subtle border border-outline-subtle text-on-surface hover:border-primary hover:text-primary transition-colors shrink-0"
          :aria-label="isMenuOpen ? t('common.closeMenu') : t('common.openMenu')"
          :aria-expanded="isMenuOpen"
          aria-controls="mobile-menu"
          @click="isMenuOpen = !isMenuOpen"
        >
          <Menu v-if="!isMenuOpen" :size="20" aria-hidden="true" />
          <X v-else :size="20" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!-- Mobile sheet -->
    <div
      v-if="isMenuOpen"
      id="mobile-menu"
      class="md:hidden border-t border-outline-subtle bg-surface px-6 py-4 flex flex-col gap-3"
    >
      <NuxtLink
        v-for="link in navLinks"
        :key="link.to"
        :to="link.to"
        :exact-active-class="link.exact ? 'text-primary' : ''"
        :active-class="link.exact ? '' : 'text-primary'"
        class="py-2 font-headline text-[16px] font-semibold text-on-surface"
      >
        {{ link.name }}
      </NuxtLink>
      <div class="flex flex-wrap items-center gap-3 pt-3 border-t border-outline-subtle">
        <LocaleSwitcher class="sm:hidden" />
        <NuxtLink
          :to="localePath('/contato')"
          class="inline-flex items-center px-5 py-2.5 rounded-full bg-primary text-on-primary font-headline text-[14px] font-semibold"
        >
          {{ t('common.talkToMe') }}
        </NuxtLink>
      </div>
    </div>
  </header>
</template>

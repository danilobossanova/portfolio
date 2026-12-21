<script setup lang="ts">
import { ArrowUp } from 'lucide-vue-next'
import { useI18n } from '#imports'

const { t } = useI18n()
const { data: profile } = useSiteProfile()

// Frozen at build via useState so the SSR payload carries the year
// through hydration — guards against a mismatch when the build and a
// visit sit on opposite sides of a year boundary.
const currentYear = useState('copyright-year', () => new Date().getFullYear())

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  })
}
</script>

<template>
  <footer class="bg-surface border-t border-outline-subtle py-8">
    <div
      class="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
    >
      <div class="flex flex-col gap-1">
        <span class="font-headline text-[18px] font-semibold text-on-surface">
          {{ profile?.fullName }}
        </span>
        <span class="font-body text-[13px] text-on-surface-muted">
          © {{ currentYear }} {{ profile?.brandName }}. {{ t('common.allRightsReserved') }}.
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-5">
        <a
          v-for="link in profile?.social ?? []"
          :key="link.kind"
          :href="link.href"
          :target="link.kind === 'email' ? undefined : '_blank'"
          :rel="link.kind === 'email' ? undefined : 'noopener noreferrer'"
          class="font-headline text-[15px] font-semibold text-on-surface-muted hover:text-primary transition-colors"
        >
          {{ link.label }}
        </a>

        <button
          type="button"
          class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-subtle text-on-surface border border-outline-subtle hover:border-primary hover:text-primary transition-colors shrink-0"
          :aria-label="t('common.backToTop')"
          @click="scrollToTop"
        >
          <ArrowUp :size="18" aria-hidden="true" />
        </button>
      </div>
    </div>
  </footer>
</template>

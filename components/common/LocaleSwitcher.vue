<script setup lang="ts">
import type { LocaleObject } from '@nuxtjs/i18n'
import { useI18n, useSwitchLocalePath } from '#imports'

const { locale, locales, t } = useI18n()
const switchLocalePath = useSwitchLocalePath()

const options = computed(() => locales.value as LocaleObject[])
</script>

<template>
  <div
    class="inline-flex items-center p-1 rounded-full bg-surface-subtle border border-outline-subtle shrink-0"
    role="group"
    :aria-label="t('common.languageSelection')"
  >
    <NuxtLink
      v-for="item in options"
      :key="item.code"
      :to="switchLocalePath(item.code)"
      :aria-current="item.code === locale ? 'true' : undefined"
      :class="[
        'px-3 py-1 rounded-full font-headline text-[12px] font-medium tracking-[0.6px] uppercase whitespace-nowrap shrink-0 transition-colors duration-150',
        item.code === locale
          ? 'bg-on-surface text-surface'
          : 'text-on-surface-muted hover:text-on-surface',
      ]"
    >
      {{ item.code }}
    </NuxtLink>
  </div>
</template>

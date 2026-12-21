<script setup lang="ts">
import { useI18n } from '#imports'

const { locale } = useI18n()
const route = useRoute()
const config = useRuntimeConfig()
const { data: profile } = await useSiteProfile()

const brandName = computed(() => profile.value?.brandName ?? '')

/**
 * Canonical só quando `NUXT_PUBLIC_SITE_URL` aponta para o domínio real —
 * ver `composables/useCanonical.ts`. Com a base default (localhost), o link
 * é omitido em vez de sair errado.
 */
const canonical = computed(() =>
  montarCanonical(String(config.public.siteUrl ?? ''), route.fullPath),
)

useHead({
  htmlAttrs: { lang: locale },
  titleTemplate: (titleChunk) =>
    titleChunk ? `${titleChunk} — ${brandName.value}` : brandName.value,
  link: computed(() => (canonical.value ? [{ rel: 'canonical', href: canonical.value }] : [])),
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

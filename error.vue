<script setup lang="ts">
import type { NuxtError } from '#app'
import { useI18n, useLocalePath } from '#imports'

defineProps<{ error: NuxtError }>()

const { t } = useI18n()
const localePath = useLocalePath()
const handleError = () => clearError({ redirect: localePath('/') })

useHead({ title: t('pages.notFound.title') })
</script>

<template>
  <NuxtLayout>
    <section class="hero-aura min-h-[70vh] flex items-center justify-center px-6 lg:px-10 py-20">
      <div class="max-w-xl text-center flex flex-col items-center gap-5">
        <p class="font-display text-[64px] leading-none font-semibold text-primary tabular-nums">
          {{ error.statusCode }}
        </p>
        <h1
          class="font-display text-[28px] leading-[34px] lg:text-[40px] lg:leading-[48px] tracking-[-0.6px] font-semibold text-on-surface text-balance"
        >
          {{ t('pages.notFound.title') }}
        </h1>
        <p class="font-body text-[17px] leading-[28px] text-on-surface-muted text-pretty">
          {{ t('pages.notFound.description') }}
        </p>
        <button
          type="button"
          class="mt-2 inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-primary text-on-primary font-headline text-[15px] font-semibold hover:bg-on-primary-soft transition-colors"
          @click="handleError"
        >
          {{ t('pages.notFound.home') }}
        </button>
      </div>
    </section>
  </NuxtLayout>
</template>

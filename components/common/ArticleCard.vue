<script setup lang="ts">
import { PenLine } from 'lucide-vue-next'
import { useI18n, useLocalePath } from '#imports'
import type { Article } from '@core/domain/entities/Article'

const props = defineProps<{ article: Article; eager?: boolean }>()

const { t } = useI18n()
const localePath = useLocalePath()
const { formatDayMonth } = useFormatters()

const badge = computed(() => formatDayMonth(props.article.publishedAt))
</script>

<template>
  <NuxtLink
    :to="localePath(`/artigos/${article.slug}`)"
    class="group h-full flex flex-col gap-5 rounded-2xl"
  >
    <div
      class="relative w-full rounded-2xl overflow-hidden aspect-[16/10] bg-surface-subtle border border-outline-subtle shadow-card shrink-0"
    >
      <img
        v-if="article.coverImage"
        :src="article.coverImage"
        :alt="article.title"
        width="1376"
        height="860"
        :loading="eager ? 'eager' : 'lazy'"
        :fetchpriority="eager ? 'high' : undefined"
        decoding="async"
        referrerpolicy="no-referrer"
        class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
      <!-- Articles without artwork get a deliberate placeholder rather than a
           blank frame or a random stock photo. -->
      <div
        v-else
        class="w-full h-full flex items-center justify-center bg-surface-subtle"
        aria-hidden="true"
      >
        <PenLine class="w-10 h-10 text-on-surface-muted/40" />
      </div>
      <div
        v-if="badge.day"
        class="absolute top-4 right-4 min-w-14 px-3.5 py-2 rounded-xl bg-secondary text-on-primary flex flex-col items-center justify-center shadow-float tabular-nums"
      >
        <span class="font-headline text-[18px] font-semibold leading-none">{{ badge.day }}</span>
        <span class="font-body text-[13px] leading-tight">{{ badge.month }}</span>
      </div>
    </div>

    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-2 text-[13px]">
        <span class="font-headline text-[15px] font-semibold text-primary">
          {{ article.category }}
        </span>
        <span class="font-body text-on-surface-muted" aria-hidden="true">·</span>
        <span class="font-body text-on-surface-muted">
          {{ article.readTimeMinutes }} {{ t('sections.writing.readTime') }}
        </span>
      </div>

      <h3
        class="font-headline text-[22px] leading-[30px] tracking-[-0.2px] font-semibold text-on-surface group-hover:text-primary transition-colors text-balance"
      >
        {{ article.title }}
      </h3>

      <p class="font-body text-[15px] leading-[24px] text-on-surface-muted text-pretty">
        {{ article.excerpt }}
      </p>
    </div>
  </NuxtLink>
</template>

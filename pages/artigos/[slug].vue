<script setup lang="ts">
import { ArrowLeft } from 'lucide-vue-next'
import { useI18n, useLocalePath } from '#imports'
import MarkdownRenderer from '~/components/common/MarkdownRenderer.vue'

const route = useRoute()
const { t } = useI18n()
const localePath = useLocalePath()
const { formatDate } = useFormatters()

const slug = computed(() => String(route.params.slug))
const { data: article } = await useArticle(slug.value)

if (!article.value) {
  throw createError({ statusCode: 404, statusMessage: 'Article not found', fatal: true })
}

useHead({
  title: article.value.title,
  meta: [
    { name: 'description', content: article.value.excerpt },
    { name: 'author', content: article.value.author },
    { property: 'og:title', content: article.value.title },
    { property: 'og:description', content: article.value.excerpt },
    { property: 'og:type', content: 'article' },
    { property: 'article:published_time', content: article.value.publishedAt },
    ...(article.value.coverImage
      ? [{ property: 'og:image', content: article.value.coverImage }]
      : []),
  ],
})
</script>

<template>
  <article v-if="article">
    <header class="hero-aura border-b border-outline-subtle">
      <div class="max-w-3xl mx-auto px-6 lg:px-10 py-16 lg:py-20 flex flex-col gap-5">
        <NuxtLink
          :to="localePath('/artigos')"
          class="inline-flex items-center gap-2 font-headline text-[14px] font-semibold text-on-surface-muted hover:text-primary transition-colors self-start"
        >
          <ArrowLeft class="w-4 h-4" aria-hidden="true" />
          {{ t('sections.writing.backToList') }}
        </NuxtLink>

        <div class="flex items-center gap-2 text-[13px]">
          <span class="font-headline text-[15px] font-semibold text-primary">
            {{ article.category }}
          </span>
          <span class="font-body text-on-surface-muted" aria-hidden="true">·</span>
          <span class="font-body text-on-surface-muted">
            {{ article.readTimeMinutes }} {{ t('sections.writing.readTime') }}
          </span>
        </div>

        <h1
          class="font-display text-[32px] leading-[38px] tracking-[-0.5px] lg:text-[48px] lg:leading-[56px] lg:tracking-[-1px] font-semibold text-on-surface text-balance"
        >
          {{ article.title }}
        </h1>

        <p class="font-body text-[17px] leading-[28px] text-on-surface-muted text-pretty">
          {{ article.excerpt }}
        </p>

        <div
          class="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 border-t border-outline-subtle font-body text-[13px] text-on-surface-muted"
        >
          <span>{{ t('sections.writing.author') }}: {{ article.author }}</span>
          <span>{{ t('sections.writing.publishedAt') }} {{ formatDate(article.publishedAt) }}</span>
        </div>
      </div>
    </header>

    <div v-if="article.coverImage" class="max-w-5xl mx-auto px-6 lg:px-10 -mt-8 lg:-mt-10">
      <div
        class="aspect-video overflow-hidden rounded-2xl border border-outline-subtle shadow-card bg-surface-subtle"
      >
        <img
          :src="article.coverImage"
          :alt="article.title"
          width="1376"
          height="774"
          fetchpriority="high"
          decoding="async"
          referrerpolicy="no-referrer"
          class="w-full h-full object-cover"
        />
      </div>
    </div>

    <div class="max-w-3xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
      <MarkdownRenderer :source="article.body" />

      <div
        v-if="article.tags.length"
        class="mt-14 pt-8 border-t border-outline-subtle flex flex-wrap gap-2"
      >
        <span
          v-for="tag in article.tags"
          :key="tag"
          class="px-3 py-1 rounded-full bg-surface-subtle border border-outline-subtle font-headline text-[12px] font-medium text-on-surface-muted"
        >
          #{{ tag }}
        </span>
      </div>
    </div>
  </article>
</template>

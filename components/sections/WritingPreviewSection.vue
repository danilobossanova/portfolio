<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import { useI18n, useLocalePath } from '#imports'
import ArticleCard from '~/components/common/ArticleCard.vue'
import SectionHeader from '~/components/common/SectionHeader.vue'

const { t } = useI18n()
const localePath = useLocalePath()
const { data: articles } = useArticleList({ limit: 3 })
</script>

<template>
  <section
    id="conteudo"
    class="bg-surface-subtle border-y border-outline-subtle py-20 lg:py-24"
  >
    <div class="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col gap-12">
      <SectionHeader
        :eyebrow="t('sections.writing.eyebrow')"
        :title="t('sections.writing.title')"
        :description="t('sections.writing.description')"
      />

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
        <ArticleCard
          v-for="article in articles ?? []"
          :key="article.slug"
          :article="article"
        />
      </div>

      <div class="flex justify-center pt-2">
        <NuxtLink
          :to="localePath('/artigos')"
          class="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full border-2 border-primary text-on-surface font-headline text-[15px] font-semibold whitespace-nowrap shrink-0 hover:bg-primary hover:text-on-primary transition-colors duration-150"
        >
          <span>{{ t('sections.writing.viewAll') }}</span>
          <ArrowRight class="w-[18px] h-[18px]" aria-hidden="true" />
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

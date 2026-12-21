<script setup lang="ts">
import { useI18n } from '#imports'
import SearchBar from '~/components/common/SearchBar.vue'
import ArticleCard from '~/components/common/ArticleCard.vue'
import PageHeader from '~/components/common/PageHeader.vue'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const term = ref(String(route.query.q ?? ''))
const debounced = refDebounced(term, 300)

watch(debounced, (value) => {
  router.replace({ query: value ? { q: value } : {} })
})

const { data: results, pending } = useArticleSearch(debounced)

useHead({ title: t('pages.search.title') })
</script>

<template>
  <div>
    <PageHeader :eyebrow="t('nav.search')" :title="t('pages.search.title')" />

    <section class="max-w-5xl mx-auto px-6 lg:px-10 py-16 lg:py-20 flex flex-col gap-10">
      <SearchBar v-model="term" :placeholder="t('pages.search.placeholder')" />

      <p v-if="term.length < 2" class="font-body text-on-surface-muted">
        {{ t('pages.search.prompt') }}
      </p>

      <p v-else-if="pending" class="font-body text-on-surface-muted" role="status">…</p>

      <template v-else>
        <p
          class="font-headline text-[15px] font-semibold text-primary"
          role="status"
          aria-live="polite"
        >
          {{ t('pages.search.resultsCount', { count: results?.length ?? 0 }, results?.length ?? 0) }}
        </p>

        <div
          v-if="results && results.length"
          class="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch"
        >
          <ArticleCard v-for="article in results" :key="article.slug" :article="article" />
        </div>

        <p v-else class="font-body text-on-surface-muted">
          {{ t('pages.search.empty', { query: term }) }}
        </p>
      </template>
    </section>
  </div>
</template>

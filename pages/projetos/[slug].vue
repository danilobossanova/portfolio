<script setup lang="ts">
import { ArrowLeft } from 'lucide-vue-next'
import { useI18n, useLocalePath } from '#imports'
import MarkdownRenderer from '~/components/common/MarkdownRenderer.vue'

const route = useRoute()
const { t } = useI18n()
const localePath = useLocalePath()
const { formatDate } = useFormatters()
const { SOFT_TONE, TEXT_TONE } = useAccent()

const slug = computed(() => String(route.params.slug))
const { data: project } = await useProject(slug.value)

if (!project.value) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
}

useHead({
  title: project.value.title,
  meta: [
    { name: 'description', content: project.value.summary },
    { property: 'og:title', content: project.value.title },
    { property: 'og:description', content: project.value.summary },
    { property: 'og:image', content: project.value.coverImage },
  ],
})

/** Problem → solution → outcome, each with its own accent. */
const narrative = computed(() => [
  { key: 'context', label: t('sections.projects.context'), body: project.value!.context, tone: 'primary' as const },
  { key: 'solution', label: t('sections.projects.solution'), body: project.value!.solution, tone: 'tertiary' as const },
  { key: 'result', label: t('sections.projects.result'), body: project.value!.result, tone: 'secondary' as const },
])
</script>

<template>
  <article v-if="project">
    <header class="hero-aura border-b border-outline-subtle">
      <div class="max-w-5xl mx-auto px-6 lg:px-10 py-16 lg:py-20 flex flex-col gap-5">
        <NuxtLink
          :to="localePath('/projetos')"
          class="inline-flex items-center gap-2 font-headline text-[14px] font-semibold text-on-surface-muted hover:text-primary transition-colors self-start"
        >
          <ArrowLeft class="w-4 h-4" aria-hidden="true" />
          {{ t('sections.projects.backToList') }}
        </NuxtLink>

        <div class="flex flex-wrap gap-2">
          <span
            v-for="(tag, index) in project.tags"
            :key="tag"
            :class="[
              'px-3 py-1 rounded-full font-headline text-[12px] font-medium tracking-[0.6px] uppercase whitespace-nowrap',
              index === 0 ? SOFT_TONE.primary : 'bg-surface-subtle text-on-surface-muted',
            ]"
          >
            {{ tag }}
          </span>
        </div>

        <h1
          class="font-display text-[32px] leading-[38px] tracking-[-0.5px] lg:text-[48px] lg:leading-[56px] lg:tracking-[-1px] font-semibold text-on-surface text-balance"
        >
          {{ project.title }}
        </h1>

        <p class="font-body text-[17px] leading-[28px] text-on-surface-muted text-pretty max-w-prose">
          {{ project.summary }}
        </p>

        <p class="font-body text-[13px] text-on-surface-muted pt-4 border-t border-outline-subtle">
          {{ t('sections.projects.publishedAt') }} {{ formatDate(project.publishedAt) }}
        </p>
      </div>
    </header>

    <div class="max-w-5xl mx-auto px-6 lg:px-10 -mt-8 lg:-mt-10">
      <div
        class="aspect-video overflow-hidden rounded-2xl border border-outline-subtle shadow-card bg-surface-subtle"
      >
        <img
          :src="project.coverImage"
          :alt="project.title"
          width="1200"
          height="675"
          fetchpriority="high"
          decoding="async"
          referrerpolicy="no-referrer"
          class="w-full h-full object-cover"
        />
      </div>
    </div>

    <section class="max-w-5xl mx-auto px-6 lg:px-10 pt-16 lg:pt-20">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        <article
          v-for="block in narrative"
          :key="block.key"
          class="h-full p-6 rounded-2xl bg-surface-card shadow-card border border-outline-subtle flex flex-col gap-3"
        >
          <h2
            class="font-headline text-[15px] font-semibold tracking-[0.6px] uppercase"
            :class="TEXT_TONE[block.tone]"
          >
            {{ block.label }}
          </h2>
          <p class="font-body text-[15px] leading-[24px] text-on-surface-muted text-pretty">
            {{ block.body }}
          </p>
        </article>
      </div>
    </section>

    <section
      v-if="project.metrics?.length"
      class="max-w-5xl mx-auto px-6 lg:px-10 pt-10"
      :aria-label="t('sections.projects.metrics')"
    >
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          v-for="metric in project.metrics"
          :key="metric.label"
          class="p-6 rounded-2xl bg-surface-subtle border border-outline-subtle text-center flex flex-col gap-1"
        >
          <span class="font-display text-[28px] font-semibold text-primary tabular-nums">
            {{ metric.value }}
          </span>
          <span class="font-body text-[13px] text-on-surface-muted">{{ metric.label }}</span>
        </div>
      </div>
    </section>

    <!--
      The cards above are the at-a-glance summary; this is the long form.
      Labelling it keeps the overlap reading as summary-then-detail rather
      than as the same text printed twice.
    -->
    <div v-if="project.body" class="max-w-3xl mx-auto px-6 lg:px-10 pt-16 lg:pt-20">
      <h2
        class="font-headline text-[15px] font-semibold tracking-[0.6px] uppercase text-primary mb-6 pb-4 border-b border-outline-subtle"
      >
        {{ t('sections.projects.caseDetail') }}
      </h2>
      <MarkdownRenderer :source="project.body" />
    </div>

    <section class="max-w-5xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
      <h2 class="font-headline text-[15px] font-semibold tracking-[0.6px] uppercase text-primary mb-4">
        {{ t('sections.projects.stack') }}
      </h2>
      <div class="flex flex-wrap gap-2">
        <span
          v-for="tech in project.stack"
          :key="tech"
          class="px-3 py-1.5 rounded-full bg-surface-subtle border border-outline-subtle font-label text-[12px] text-on-surface-muted"
        >
          {{ tech }}
        </span>
      </div>
    </section>
  </article>
</template>

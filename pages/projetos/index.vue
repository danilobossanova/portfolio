<script setup lang="ts">
import { useI18n } from '#imports'
import ProjectCard from '~/components/common/ProjectCard.vue'
import PageHeader from '~/components/common/PageHeader.vue'

const { t } = useI18n()
const { toneAt } = useAccent()
const { data: projects } = useProjectList()

useHead({ title: t('pages.projects.title') })
</script>

<template>
  <div>
    <PageHeader
      :eyebrow="t('sections.projects.eyebrow')"
      :title="t('pages.projects.title')"
      :subtitle="t('pages.projects.subtitle')"
    />
    <section class="max-w-7xl mx-auto px-6 lg:px-10 py-20 lg:py-24">
      <div
        v-if="projects && projects.length"
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
      >
        <ProjectCard
          v-for="(project, index) in projects"
          :key="project.slug"
          :project="project"
          :tone="toneAt(index)"
        />
      </div>
      <p v-else class="font-body text-on-surface-muted">{{ t('pages.projects.empty') }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import { useI18n, useLocalePath } from '#imports'
import ProjectCard from '~/components/common/ProjectCard.vue'
import SectionHeader from '~/components/common/SectionHeader.vue'

const { t } = useI18n()
const localePath = useLocalePath()
const { toneAt } = useAccent()
const { data: projects } = useProjectList()

const preview = computed(() => (projects.value ?? []).slice(0, 3))
</script>

<template>
  <section id="projetos" class="bg-surface py-20 lg:py-24">
    <div class="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col gap-12">
      <SectionHeader
        :eyebrow="t('sections.projects.eyebrow')"
        :title="t('sections.projects.title')"
      />

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        <ProjectCard
          v-for="(project, index) in preview"
          :key="project.slug"
          :project="project"
          :tone="toneAt(index)"
        />
      </div>

      <div class="flex justify-center pt-2">
        <NuxtLink
          :to="localePath('/projetos')"
          class="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full border-2 border-primary text-on-surface font-headline text-[15px] font-semibold whitespace-nowrap shrink-0 hover:bg-primary hover:text-on-primary transition-colors duration-150"
        >
          <span>{{ t('sections.projects.viewAll') }}</span>
          <ArrowRight class="w-[18px] h-[18px]" aria-hidden="true" />
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

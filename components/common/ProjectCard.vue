<script setup lang="ts">
import { ArrowRight, ArrowUpRight } from 'lucide-vue-next'
import { useI18n, useLocalePath } from '#imports'
import type { Project } from '@core/domain/entities/Project'
import type { AccentTone } from '~/composables/useAccent'

const props = defineProps<{ project: Project; tone?: AccentTone }>()

const { t } = useI18n()
const localePath = useLocalePath()
const { SOFT_TONE } = useAccent()

// The leading tag carries the card's accent; the rest stay neutral so the
// grid does not turn into a wall of colour.
const leadTone = computed(() => SOFT_TONE[props.tone ?? 'primary'])
</script>

<template>
  <NuxtLink
    :to="localePath(`/projetos/${project.slug}`)"
    class="group h-full p-8 rounded-2xl bg-surface-card shadow-card border border-outline-subtle flex flex-col justify-between gap-6 hover:border-primary transition-colors duration-150"
  >
    <div class="flex flex-col gap-4">
      <div class="flex items-start justify-between gap-3">
        <div class="flex flex-wrap gap-2">
          <span
            v-for="(tag, index) in project.tags"
            :key="tag"
            :class="[
              'px-3 py-1 rounded-full font-headline text-[12px] font-medium tracking-[0.6px] uppercase whitespace-nowrap',
              index === 0 ? leadTone : 'bg-surface-subtle text-on-surface-muted',
            ]"
          >
            {{ tag }}
          </span>
        </div>
        <ArrowUpRight
          class="w-5 h-5 shrink-0 text-on-surface-muted group-hover:text-primary transition-colors"
          aria-hidden="true"
        />
      </div>

      <h3
        class="font-headline text-[22px] leading-[30px] tracking-[-0.2px] font-semibold text-on-surface text-balance"
      >
        {{ project.title }}
      </h3>

      <p class="font-body text-[15px] leading-[24px] text-on-surface-muted text-pretty">
        {{ project.summary }}
      </p>
    </div>

    <span class="font-headline text-[15px] font-semibold text-primary inline-flex items-center gap-1.5">
      {{ t('sections.projects.explore') }}
      <ArrowRight
        class="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
        aria-hidden="true"
      />
    </span>
  </NuxtLink>
</template>

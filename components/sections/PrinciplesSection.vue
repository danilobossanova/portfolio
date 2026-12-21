<script setup lang="ts">
import { useI18n } from '#imports'
import SectionHeader from '~/components/common/SectionHeader.vue'

const { t } = useI18n()
const { data: principles } = usePrinciples()
const { toneAt, SOFT_TONE } = useAccent()
</script>

<template>
  <section
    id="principios"
    class="bg-surface-subtle border-y border-outline-subtle py-20 lg:py-24"
  >
    <div class="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col gap-12">
      <SectionHeader
        :eyebrow="t('sections.principles.eyebrow')"
        :title="t('sections.principles.title')"
      />

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        <article
          v-for="(principle, index) in principles ?? []"
          :key="principle.id"
          class="h-full p-8 rounded-2xl bg-surface-card shadow-card border border-outline-subtle flex flex-col gap-4"
        >
          <span
            class="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
            :class="SOFT_TONE[toneAt(index)]"
          >
            <component :is="useIcon(principle.icon)" class="w-7 h-7" aria-hidden="true" />
          </span>
          <h3
            class="font-headline text-[22px] leading-[30px] tracking-[-0.2px] font-semibold text-on-surface"
          >
            {{ principle.title }}
          </h3>
          <p class="font-body text-[15px] leading-[24px] text-on-surface-muted text-pretty">
            {{ principle.description }}
          </p>
        </article>
      </div>
    </div>
  </section>
</template>

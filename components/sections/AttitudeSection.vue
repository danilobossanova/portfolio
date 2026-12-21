<script setup lang="ts">
import { useI18n } from '#imports'
import SectionHeader from '~/components/common/SectionHeader.vue'

const { t } = useI18n()
const { data: attitudes } = useAttitudes()
const { toneAt, SOFT_TONE } = useAccent()
</script>

<template>
  <section id="atitude" class="bg-surface py-20 lg:py-24">
    <div class="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col gap-12">
      <SectionHeader
        :eyebrow="t('sections.attitude.eyebrow')"
        :title="t('sections.attitude.title')"
      />

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="(attitude, index) in attitudes ?? []"
          :key="attitude.id"
          class="p-6 rounded-2xl bg-surface-card shadow-card border border-outline-subtle flex items-center gap-4"
        >
          <span
            class="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
            :class="SOFT_TONE[toneAt(index)]"
          >
            <component :is="useIcon(attitude.icon)" class="w-6 h-6" aria-hidden="true" />
          </span>
          <span class="font-headline text-[18px] font-semibold text-on-surface">
            {{ attitude.name }}
          </span>
        </div>
      </div>
    </div>
  </section>
</template>

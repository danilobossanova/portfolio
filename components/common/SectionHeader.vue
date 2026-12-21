<script setup lang="ts">
/**
 * Shared heading block for home sections: accent kicker, display title and an
 * optional lead paragraph. `align` keeps the two layouts the design uses — a
 * centred block for full-width sections, a left one inside split grids.
 */
withDefaults(
  defineProps<{
    eyebrow: string
    title: string
    description?: string
    align?: 'center' | 'left'
  }>(),
  { align: 'center', description: undefined },
)
</script>

<template>
  <div
    :class="[
      'flex flex-col gap-3',
      align === 'center' ? 'text-center max-w-2xl mx-auto' : 'text-left',
    ]"
  >
    <span class="font-headline text-[18px] font-semibold text-primary">{{ eyebrow }}</span>
    <h2
      class="font-display text-[28px] leading-[34px] tracking-[-0.3px] lg:text-[40px] lg:leading-[48px] lg:tracking-[-0.6px] font-semibold text-on-surface text-balance"
    >
      {{ title }}
    </h2>
    <p
      v-if="description"
      class="font-body text-[17px] leading-[28px] text-on-surface-muted text-pretty"
    >
      {{ description }}
    </p>
  </div>
</template>

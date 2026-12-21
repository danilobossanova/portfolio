<script setup lang="ts">
/**
 * Opening block for the inner pages. Mirrors the home's hero treatment —
 * aura background, accent kicker, display title — so a list page reads as the
 * same site rather than a bare index.
 */
defineProps<{
  eyebrow?: string
  title: string
  subtitle?: string
}>()
</script>

<template>
  <header class="hero-aura border-b border-outline-subtle">
    <div
      class="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20 flex flex-col gap-3 text-center items-center"
    >
      <span v-if="eyebrow" class="font-headline text-[18px] font-semibold text-primary">
        {{ eyebrow }}
      </span>
      <h1
        class="font-display text-[32px] leading-[38px] tracking-[-0.5px] lg:text-[48px] lg:leading-[56px] lg:tracking-[-1px] font-semibold text-on-surface text-balance"
      >
        {{ title }}
      </h1>
      <p
        v-if="subtitle"
        class="font-body text-[17px] leading-[28px] text-on-surface-muted text-pretty max-w-2xl"
      >
        {{ subtitle }}
      </p>
    </div>
  </header>
</template>

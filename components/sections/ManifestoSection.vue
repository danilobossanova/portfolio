<script setup lang="ts">
import { useI18n, useLocalePath } from '#imports'

const { t } = useI18n()
const localePath = useLocalePath()
const { data: profile } = useSiteProfile()

/*
 * The hero already opens with the first manifesto paragraph, so this section
 * picks up from the second and promotes the closing one into the pull quote.
 * That way every paragraph is shown exactly once.
 */
const paragraphs = computed(() => profile.value?.manifesto ?? [])
const body = computed(() => paragraphs.value.slice(1, -1))
const quote = computed(() =>
  paragraphs.value.length > 1 ? paragraphs.value[paragraphs.value.length - 1] : undefined,
)
</script>

<template>
  <section id="manifesto" class="bg-surface py-20 lg:py-24">
    <div class="max-w-7xl mx-auto px-6 lg:px-10">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div class="lg:col-span-5 flex flex-col gap-4">
          <span class="font-headline text-[18px] font-semibold text-primary">
            {{ t('sections.about.eyebrow') }}
          </span>
          <h2
            class="font-display text-[28px] leading-[34px] tracking-[-0.3px] lg:text-[40px] lg:leading-[48px] lg:tracking-[-0.6px] font-semibold text-on-surface text-balance"
          >
            {{ t('sections.about.title') }}
          </h2>
          <div class="pt-2">
            <NuxtLink
              :to="localePath('/contato')"
              class="inline-flex items-center justify-center px-7 py-3 rounded-full bg-primary text-on-primary font-headline text-[15px] font-semibold whitespace-nowrap shrink-0 hover:bg-on-primary-soft transition-colors duration-150"
            >
              {{ t('sections.about.cta') }}
            </NuxtLink>
          </div>
        </div>

        <div class="lg:col-span-7 flex flex-col gap-5">
          <div
            v-if="profile?.manifestoImage"
            class="aspect-video w-full overflow-hidden rounded-2xl border border-outline-subtle shadow-card"
          >
            <img
              :src="profile.manifestoImage"
              :alt="profile.fullName"
              width="1280"
              height="720"
              loading="lazy"
              decoding="async"
              class="w-full h-full object-cover"
            />
          </div>

          <p
            v-for="(paragraph, i) in body"
            :key="i"
            class="font-body text-[17px] leading-[28px] text-on-surface-muted text-pretty"
          >
            {{ paragraph }}
          </p>

          <div v-if="quote" class="p-6 rounded-2xl bg-surface-subtle border border-outline-subtle">
            <p
              class="font-headline text-[18px] leading-[26px] font-semibold text-on-surface text-pretty"
            >
              {{ quote }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

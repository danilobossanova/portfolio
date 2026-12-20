<script setup lang="ts">
import { Pause, Play } from 'lucide-vue-next'
import { useI18n } from '#imports'

const { t } = useI18n()
const { data: stacks } = useExperience()
const { toneAtWithNeutral, SOFT_TONE } = useAccent()

/*
 * The domain groups tools by stack; the marquee wants one flat list. Flatten
 * here rather than reshaping the entity — the grouping is still what the CMS
 * returns and what the detail copy relies on.
 */
const tools = computed(() =>
  (stacks.value ?? []).flatMap((stack, stackIndex) =>
    stack.items.map((item, itemIndex) => ({
      key: `${stack.id}-${item.name}`,
      name: item.name,
      category: stack.title,
      level: item.level,
      icon: useStackIcon(stack.id),
      tone: toneAtWithNeutral(stackIndex * 3 + itemIndex),
    })),
  ),
)

const isPaused = ref(false)

// Decorative asset for this section. It lives outside SiteProfile because the
// CMS does not model a toolkit image yet; when it does, it moves into the
// domain like `avatar` and `manifestoImage`.
const TOOLKIT_IMAGE = '/images/profile/danilo-ferramental.webp'
</script>

<template>
  <section
    id="ferramental"
    class="bg-surface-subtle border-y border-outline-subtle py-20 lg:py-24"
  >
    <div class="max-w-7xl mx-auto px-6 lg:px-10">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div class="lg:col-span-6 flex flex-col gap-6">
          <div class="flex flex-col gap-3">
            <div class="flex items-center justify-between gap-4">
              <span class="font-headline text-[18px] font-semibold text-primary">
                {{ t('sections.experience.eyebrow') }}
              </span>
              <button
                type="button"
                :aria-pressed="isPaused"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-outline-subtle text-on-surface-muted hover:text-primary hover:border-primary font-headline text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors"
                @click="isPaused = !isPaused"
              >
                <Play v-if="isPaused" class="w-3.5 h-3.5" aria-hidden="true" />
                <Pause v-else class="w-3.5 h-3.5" aria-hidden="true" />
                <span>{{ isPaused ? t('sections.experience.resume') : t('sections.experience.pause') }}</span>
              </button>
            </div>

            <h2
              class="font-display text-[28px] leading-[34px] tracking-[-0.3px] lg:text-[40px] lg:leading-[48px] lg:tracking-[-0.6px] font-semibold text-on-surface text-balance"
            >
              {{ t('sections.experience.title') }}
            </h2>
            <p class="font-body text-[17px] leading-[28px] text-on-surface-muted text-pretty">
              {{ t('sections.experience.description') }}
            </p>
          </div>

          <div
            class="relative h-80 overflow-hidden"
            role="list"
            :aria-label="t('sections.experience.carouselAria')"
          >
            <div
              class="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-surface-subtle to-transparent z-10"
            />
            <div
              class="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-surface-subtle to-transparent z-10"
            />

            <div
              class="animate-marquee-up flex flex-col"
              :class="{ 'is-paused': isPaused }"
            >
              <!--
                The list is rendered twice so the -50% translate loops
                seamlessly. The clone is hidden from assistive tech.
              -->
              <div
                v-for="pass in 2"
                :key="pass"
                class="flex flex-col gap-3 pb-3"
                :aria-hidden="pass === 2 ? 'true' : undefined"
              >
                <div
                  v-for="tool in tools"
                  :key="`${pass}-${tool.key}`"
                  role="listitem"
                  class="p-4 rounded-2xl bg-surface-card shadow-card border border-outline-subtle flex items-center justify-between gap-4"
                >
                  <div class="flex items-center gap-3.5 min-w-0">
                    <span
                      class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      :class="SOFT_TONE[tool.tone]"
                    >
                      <component :is="tool.icon" class="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <span
                      class="font-headline text-[18px] leading-[26px] font-semibold text-on-surface truncate"
                    >
                      {{ tool.name }}
                    </span>
                  </div>
                  <span
                    class="font-body text-[13px] text-on-surface-muted whitespace-nowrap shrink-0"
                  >
                    {{ tool.category }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-6 flex justify-center">
          <img
            :src="TOOLKIT_IMAGE"
            :alt="t('sections.experience.title')"
            width="1200"
            height="896"
            loading="lazy"
            decoding="async"
            class="w-full max-w-lg h-auto object-contain rounded-3xl mix-blend-multiply dark:mix-blend-normal"
          />
        </div>
      </div>
    </div>
  </section>
</template>

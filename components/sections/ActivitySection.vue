<script setup lang="ts">
import { Clock, Terminal, Star, ArrowUpRight, Play, Pause, SkipForward, AudioLines } from 'lucide-vue-next'
import { useI18n } from '#imports'
import SectionHeader from '~/components/common/SectionHeader.vue'
import type { ContributionDay } from '@core/domain/entities/Activity'

const { t, locale } = useI18n()
const { data: activity } = useActivitySnapshot()
const { toneAtWithNeutral, SOLID_TONE } = useAccent()

const coding = computed(() => activity.value?.coding)
const code = computed(() => activity.value?.code)
const tracks = computed(() => activity.value?.tracks ?? [])

const commitsLabel = computed(() =>
  t('sections.activity.codeCommits', {
    count: (code.value?.commitsPerYear ?? 0).toLocaleString(locale.value),
  }),
)

/* Heatmap readout — the hovered cell, falling back to the period summary. */
const hoveredCell = ref<ContributionDay | null>(null)
const heatmapReadout = computed(() =>
  hoveredCell.value
    ? t('sections.activity.codeCommitsOn', {
        count: hoveredCell.value.commits,
        date: hoveredCell.value.date,
      })
    : t('sections.activity.codeRecent'),
)

const cellClass = (level: ContributionDay['level']) => {
  if (level === 0) return 'bg-outline-subtle'
  if (level === 1) return 'bg-secondary-soft border border-secondary/30'
  return 'bg-secondary'
}

/* Track strip — a local queue over the seeded list; no audio is played. */
const trackIndex = ref(0)
const isPlaying = ref(false)
const currentTrack = computed(() => tracks.value[trackIndex.value])
const nextTrack = () => {
  if (!tracks.value.length) return
  trackIndex.value = (trackIndex.value + 1) % tracks.value.length
}
</script>

<template>
  <section v-if="activity" id="atividade" class="bg-surface py-20 lg:py-24">
    <div class="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col gap-12">
      <SectionHeader
        :eyebrow="t('sections.activity.eyebrow')"
        :title="t('sections.activity.title')"
        :description="t('sections.activity.description')"
      />

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <!-- Coding time -->
        <article
          class="lg:col-span-5 h-full p-8 rounded-2xl bg-surface-card shadow-card border border-outline-subtle flex flex-col justify-between gap-6"
        >
          <div class="flex flex-col gap-6">
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <span
                  class="w-11 h-11 rounded-xl bg-primary-soft text-on-primary-soft flex items-center justify-center shrink-0"
                >
                  <Clock class="w-5 h-5" aria-hidden="true" />
                </span>
                <div class="flex flex-col min-w-0">
                  <h3 class="font-headline text-[22px] leading-[28px] font-semibold text-on-surface">
                    {{ t('sections.activity.codingTitle') }}
                  </h3>
                  <span class="font-body text-[13px] text-on-surface-muted truncate">
                    {{ t('sections.activity.codingSubtitle') }}
                  </span>
                </div>
              </div>
              <span
                class="px-3 py-1 rounded-full bg-primary-soft text-on-primary-soft font-headline text-[12px] font-medium tabular-nums whitespace-nowrap shrink-0"
              >
                {{ coding?.total }}
              </span>
            </div>

            <ul class="flex flex-col gap-4">
              <li
                v-for="(lang, index) in coding?.languages ?? []"
                :key="lang.name"
                class="flex flex-col gap-1.5"
              >
                <div class="flex items-center justify-between gap-3 text-[13px]">
                  <span class="font-body font-semibold text-on-surface">{{ lang.name }}</span>
                  <span class="font-body text-on-surface-muted tabular-nums whitespace-nowrap">
                    {{ lang.duration }} · {{ lang.percent }}%
                  </span>
                </div>
                <div class="w-full h-2 rounded-full bg-surface-subtle overflow-hidden">
                  <div
                    class="h-full rounded-full"
                    :class="SOLID_TONE[toneAtWithNeutral(index)]"
                    :style="{ width: `${lang.percent}%` }"
                  />
                </div>
              </li>
            </ul>
          </div>

          <div
            class="pt-4 border-t border-outline-subtle flex items-center justify-between gap-3 font-body text-[13px] text-on-surface-muted"
          >
            <span>{{ t('sections.activity.codingFooterLeft') }}</span>
            <span>{{ t('sections.activity.codingFooterRight') }}</span>
          </div>
        </article>

        <!-- Repository activity -->
        <article
          class="lg:col-span-7 h-full p-8 rounded-2xl bg-surface-card shadow-card border border-outline-subtle flex flex-col gap-6"
        >
          <div class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <span
                class="w-11 h-11 rounded-xl bg-tertiary-soft text-on-tertiary-soft flex items-center justify-center shrink-0"
              >
                <Terminal class="w-5 h-5" aria-hidden="true" />
              </span>
              <div class="flex flex-col min-w-0">
                <h3 class="font-headline text-[22px] leading-[28px] font-semibold text-on-surface">
                  {{ t('sections.activity.codeTitle') }}
                </h3>
                <span class="font-body text-[13px] text-on-surface-muted truncate">
                  {{ t('sections.activity.codeSubtitle') }}
                </span>
              </div>
            </div>
            <span
              class="px-3 py-1 rounded-full bg-tertiary-soft text-on-tertiary-soft font-headline text-[12px] font-medium tabular-nums whitespace-nowrap shrink-0"
            >
              {{ commitsLabel }}
            </span>
          </div>

          <div class="p-4 rounded-xl bg-surface-subtle border border-outline-subtle flex flex-col gap-3">
            <!--
              Exposed as a single labelled image rather than 36 focusable
              cells: the detail is decorative, and the summary line below
              carries the same information in text.
            -->
            <div
              class="grid grid-cols-12 gap-1.5"
              role="img"
              :aria-label="t('sections.activity.codeHeatmapAria')"
              @mouseleave="hoveredCell = null"
            >
              <span
                v-for="cell in code?.contributions ?? []"
                :key="cell.date"
                aria-hidden="true"
                :title="t('sections.activity.codeCommitsOn', { count: cell.commits, date: cell.date })"
                class="h-3.5 rounded-sm transition-transform duration-150 hover:scale-125"
                :class="cellClass(cell.level)"
                @mouseenter="hoveredCell = cell"
              />
            </div>

            <div
              class="flex items-center justify-between gap-3 font-body text-[13px] text-on-surface-muted min-h-[20px]"
            >
              <span class="tabular-nums">{{ heatmapReadout }}</span>
              <div class="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span>{{ t('sections.activity.codeLess') }}</span>
                <span class="w-2.5 h-2.5 rounded-sm bg-outline-subtle" />
                <span class="w-2.5 h-2.5 rounded-sm bg-secondary-soft border border-secondary/30" />
                <span class="w-2.5 h-2.5 rounded-sm bg-secondary" />
                <span>{{ t('sections.activity.codeMore') }}</span>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              v-for="repo in code?.repositories ?? []"
              :key="repo.name"
              :href="repo.url"
              target="_blank"
              rel="noopener noreferrer"
              class="group p-4 rounded-xl bg-surface-subtle border border-outline-subtle flex flex-col gap-2 hover:border-primary transition-colors"
            >
              <div class="flex items-center justify-between gap-2">
                <span
                  class="font-headline text-[15px] font-semibold text-on-surface group-hover:text-primary transition-colors truncate"
                >
                  {{ repo.name }}
                </span>
                <ArrowUpRight
                  class="w-4 h-4 shrink-0 text-on-surface-muted group-hover:text-primary transition-colors"
                  aria-hidden="true"
                />
              </div>
              <p class="font-body text-[13px] leading-[20px] text-on-surface-muted">
                {{ repo.description }}
              </p>
              <div class="flex items-center gap-3 font-body text-[13px] text-on-surface-muted pt-1">
                <span>{{ repo.language }}</span>
                <span class="inline-flex items-center gap-1 tabular-nums">
                  <Star class="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  {{ repo.stars }}
                </span>
              </div>
            </a>
          </div>
        </article>

        <!-- Listening strip -->
        <div
          v-if="currentTrack"
          class="lg:col-span-12 p-6 rounded-2xl bg-surface-card shadow-card border border-outline-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div class="flex items-center gap-4 min-w-0">
            <button
              type="button"
              class="w-12 h-12 rounded-full bg-secondary-soft text-on-secondary-soft flex items-center justify-center shrink-0 hover:bg-secondary hover:text-on-primary transition-colors"
              :aria-label="isPlaying ? t('sections.activity.tracksPause') : t('sections.activity.tracksPlay')"
              :aria-pressed="isPlaying"
              @click="isPlaying = !isPlaying"
            >
              <Pause v-if="isPlaying" class="w-5 h-5" aria-hidden="true" />
              <Play v-else class="w-5 h-5 ml-0.5" aria-hidden="true" />
            </button>

            <div class="flex flex-col gap-0.5 min-w-0">
              <div class="flex items-center gap-2">
                <span class="font-headline text-[12px] font-medium tracking-[0.5px] text-secondary">
                  {{ t('sections.activity.tracksLabel') }}
                </span>
                <span v-if="isPlaying" class="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
                  <span class="w-[2px] h-3 bg-secondary rounded-full eq-bar" />
                  <span class="w-[2px] h-3 bg-secondary rounded-full eq-bar" />
                  <span class="w-[2px] h-3 bg-secondary rounded-full eq-bar" />
                </span>
                <AudioLines v-else class="w-3.5 h-3.5 text-on-surface-muted" aria-hidden="true" />
              </div>
              <span class="font-headline text-[18px] font-semibold text-on-surface truncate">
                {{ currentTrack.title }} — {{ currentTrack.artist }}
              </span>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <span class="font-body text-[13px] text-on-surface-muted">
              {{ currentTrack.mood }} ·
              <span class="tabular-nums">{{ currentTrack.duration }}</span>
            </span>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-subtle border border-outline-subtle text-on-surface hover:border-secondary hover:text-secondary font-headline text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors"
              @click="nextTrack"
            >
              <SkipForward class="w-3.5 h-3.5" aria-hidden="true" />
              <span>{{ t('sections.activity.tracksNext') }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

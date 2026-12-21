<script setup lang="ts">
import { ArrowRight, ChevronDown } from 'lucide-vue-next'
import { useI18n, useLocalePath } from '#imports'
import TechBadges from '~/components/common/TechBadges.vue'

const { t } = useI18n()
const localePath = useLocalePath()
const { data: profile } = useSiteProfile()

/**
 * Badges de tecnologia desligados por ora.
 *
 * As fotos de retrato em uso já trazem os ícones desenhados na própria
 * imagem, então o componente duplicava cada um deles na tela — dois
 * "Spring AI" lado a lado, dois "Java", e assim por diante.
 *
 * O componente continua montado e importado de propósito: quando chegar um
 * retrato sem os ícones desenhados, basta trocar esta constante para `true`
 * e os badges voltam exatamente como estavam.
 */
const MOSTRAR_BADGES = false
</script>

<template>
  <section id="inicio" class="hero-aura border-b border-outline-subtle py-16 lg:py-24">
    <div class="max-w-7xl mx-auto px-6 lg:px-10">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div class="lg:col-span-7 flex flex-col gap-6">
          <span
            class="font-headline text-[20px] sm:text-[22px] font-semibold tracking-[-0.2px] text-primary"
          >
            {{ t('hero.kicker') }}
          </span>

          <h1
            class="font-display text-[32px] leading-[38px] tracking-[-0.5px] lg:text-[54px] lg:leading-[62px] lg:tracking-[-1px] font-semibold text-on-surface text-balance"
          >
            {{ profile?.headline }}
          </h1>

          <p class="font-headline text-[18px] leading-[26px] font-semibold text-on-surface">
            {{ t('hero.specialtyPrefix') }}
            <span class="text-secondary">{{ t('hero.specialtyPrimary') }}</span>
            {{ t('hero.specialtyMiddle') }}
            <span class="text-tertiary">{{ t('hero.specialtyAccent') }}</span>
          </p>

          <p
            class="font-body text-[17px] leading-[28px] text-on-surface-muted max-w-prose text-pretty"
          >
            {{ profile?.manifesto?.[0] }}
          </p>

          <div class="flex flex-wrap items-center gap-4 pt-2">
            <NuxtLink
              :to="localePath('/projetos')"
              class="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-primary text-on-primary font-headline text-[15px] font-semibold whitespace-nowrap shrink-0 hover:bg-on-primary-soft transition-colors duration-150"
            >
              <span>{{ t('hero.ctaProjects') }}</span>
              <ArrowRight class="w-[18px] h-[18px]" aria-hidden="true" />
            </NuxtLink>

            <NuxtLink
              :to="localePath('/contato')"
              class="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-surface text-on-surface border border-outline-subtle shadow-card font-headline text-[15px] font-semibold whitespace-nowrap shrink-0 hover:border-primary hover:text-primary transition-colors duration-150"
            >
              {{ t('hero.ctaContact') }}
            </NuxtLink>
          </div>
        </div>

        <div class="lg:col-span-5 flex justify-center">
          <div class="relative w-full max-w-md flex items-center justify-center">
            <div class="w-full aspect-[3/4] overflow-hidden rounded-3xl">
              <!--
                The portrait is a cutout on a near-white plate: multiply blends
                it into the light aura, while dark mode keeps it opaque so the
                subject does not disappear into the background.
              -->
              <img
                v-if="profile?.avatar"
                :src="profile.avatar"
                :alt="profile.fullName"
                width="896"
                height="1200"
                fetchpriority="high"
                decoding="async"
                class="w-full h-full object-cover object-top mix-blend-multiply dark:mix-blend-normal"
              />
            </div>

            <TechBadges v-if="MOSTRAR_BADGES" />
          </div>
        </div>
      </div>

      <div class="hidden lg:flex justify-center pt-12">
        <a
          href="#manifesto"
          :aria-label="t('hero.scrollAria')"
          class="inline-flex items-center justify-center w-10 h-10 rounded-full border-2 border-on-surface text-on-surface hover:border-primary hover:text-primary transition-colors"
        >
          <ChevronDown class="w-5 h-5 animate-scroll-cue" aria-hidden="true" />
        </a>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useI18n } from '#imports'
import HeroSection from '~/components/sections/HeroSection.vue'
import ManifestoSection from '~/components/sections/ManifestoSection.vue'
import WritingPreviewSection from '~/components/sections/WritingPreviewSection.vue'
import ProjectsPreviewSection from '~/components/sections/ProjectsPreviewSection.vue'
import ExperienceSection from '~/components/sections/ExperienceSection.vue'
import ActivitySection from '~/components/sections/ActivitySection.vue'
import PrinciplesSection from '~/components/sections/PrinciplesSection.vue'
import AttitudeSection from '~/components/sections/AttitudeSection.vue'
import ContactSection from '~/components/sections/ContactSection.vue'

const { t } = useI18n()
useHead({ title: t('nav.home') })
</script>

<template>
  <div>
    <HeroSection />
    <ManifestoSection />
    <WritingPreviewSection />
    <ProjectsPreviewSection />
    <ExperienceSection />
    <ActivitySection />
    <PrinciplesSection />
    <AttitudeSection />
    <ContactSection />
  </div>
</template>

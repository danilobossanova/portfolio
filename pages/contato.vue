<script setup lang="ts">
import { useI18n } from '#imports'
import ContactSection from '~/components/sections/ContactSection.vue'
import PageHeader from '~/components/common/PageHeader.vue'

const { t } = useI18n()
useHead({ title: t('pages.contact.title') })
</script>

<template>
  <div>
    <PageHeader
      :eyebrow="t('sections.contact.eyebrow')"
      :title="t('pages.contact.title')"
      :subtitle="t('pages.contact.subtitle')"
    />
    <ContactSection hide-header />
  </div>
</template>

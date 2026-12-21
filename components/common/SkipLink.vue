<script setup lang="ts">
import { useI18n } from '#imports'

const { t } = useI18n()
</script>

<template>
  <a href="#main-content" class="skip-link font-headline text-[14px] font-semibold">
    {{ t('common.skipToContent') }}
  </a>
</template>

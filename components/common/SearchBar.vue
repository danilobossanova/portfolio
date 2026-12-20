<script setup lang="ts">
import { Search, X } from 'lucide-vue-next'
import { useI18n } from '#imports'

const model = defineModel<string>({ default: '' })
defineProps<{ placeholder?: string }>()

const { t } = useI18n()
const clear = () => (model.value = '')
</script>

<template>
  <div
    class="flex items-center gap-3 bg-surface-card border border-outline-subtle rounded-2xl px-5 py-3.5 shadow-card focus-within:border-primary transition-colors"
  >
    <Search :size="18" class="text-on-surface-muted shrink-0" aria-hidden="true" />
    <input
      v-model="model"
      type="search"
      :placeholder="placeholder"
      class="flex-1 min-w-0 bg-transparent outline-none font-body text-[15px] text-on-surface placeholder:text-on-surface-muted"
    />
    <button
      v-if="model"
      type="button"
      class="text-on-surface-muted hover:text-primary transition-colors shrink-0"
      :aria-label="t('common.clear')"
      @click="clear"
    >
      <X :size="18" aria-hidden="true" />
    </button>
  </div>
</template>

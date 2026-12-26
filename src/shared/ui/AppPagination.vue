<script setup lang="ts">
import { unref, type MaybeRef } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import AppButton from './AppButton.vue'
import { t } from '@/shared/i18n'

interface Props {
  page: MaybeRef<number>
  totalPages: MaybeRef<number>
  hasNext: MaybeRef<boolean>
  hasPrev: MaybeRef<boolean>
}

defineProps<Props>()

defineEmits<{
  (e: 'next'): void
  (e: 'prev'): void
}>()
</script>

<template>
  <nav :aria-label="t('appPagination.pagination')" class="mt-6 flex items-center justify-end gap-3">
    <AppButton :icon="ChevronLeft" variant="secondary" size="sm" :disabled="!unref(hasPrev)" @click="$emit('prev')">
      {{ t('appPagination.previous') }}
    </AppButton>
    <span class="text-sm font-medium tabular-nums text-ink-muted" aria-current="page">
      {{ t('appPagination.pageValueValue2', { value: unref(page) + 1, value2: unref(totalPages) || 1 }) }}
    </span>
    <AppButton :icon="ChevronRight" variant="secondary" size="sm" icon-end :disabled="!unref(hasNext)" @click="$emit('next')">
      {{ t('appPagination.next') }}
    </AppButton>
  </nav>
</template>

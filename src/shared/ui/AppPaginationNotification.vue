<script setup lang="ts">
import { unref, type MaybeRef } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import AppIconButton from './AppIconButton.vue'
import { t } from '@/shared/i18n'

/** Phân trang thu gọn cho danh sách trong dropdown. */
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
  <div class="flex w-full items-center justify-between py-1">
    <span class="text-xs font-medium tabular-nums text-ink-muted">
      {{ t('appPagination.pageValueValue2', { value: unref(page) + 1, value2: unref(totalPages) || 1 }) }}
    </span>
    <div class="flex items-center gap-1">
      <AppIconButton :icon="ChevronLeft" :label="t('appPaginationNotification.previousPage')" size="sm" :disabled="!unref(hasPrev)" @click="$emit('prev')" />
      <AppIconButton :icon="ChevronRight" :label="t('appPaginationNotification.nextPage')" size="sm" :disabled="!unref(hasNext)" @click="$emit('next')" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { t } from '@/shared/i18n'
interface Props {
  loading?: boolean
  empty?: boolean
  emptyTitle?: string
}

withDefaults(defineProps<Props>(), {
  loading: false,
  empty: false,
  emptyTitle: () => t('common.noData'),
})
</script>

<template>
  <div class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
    <!-- Filters row -->
    <div v-if="$slots.filters" class="border-b border-slate-100 px-4 py-3">
      <slot name="filters" />
    </div>

    <!-- Loading state -->
    <div v-if="loading">
      <slot name="loading">
        <div class="flex items-center justify-center py-12">
          <span class="h-6 w-6 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        </div>
      </slot>
    </div>

    <!-- Empty state -->
    <div v-else-if="empty">
      <slot name="empty">
        <div class="flex flex-col items-center justify-center py-12 text-center">
          <p class="text-sm text-slate-500">{{ emptyTitle }}</p>
        </div>
      </slot>
    </div>

    <!-- Table -->
    <div v-else class="overflow-x-auto">
      <table v-stack-table class="w-full text-sm">
        <thead class="border-b border-slate-100 bg-slate-50/60">
          <slot name="thead" />
        </thead>
        <tbody class="divide-y divide-slate-50">
          <slot name="tbody" />
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import AppEmpty from './AppEmpty.vue'
import { t } from '@/shared/i18n'

interface Props {
  loading?: boolean
  empty?: boolean
  error?: string | null | boolean
  emptyTitle?: string
  emptyDescription?: string
  errorTitle?: string
}

withDefaults(defineProps<Props>(), {
  loading: false,
  empty: false,
  error: null,
  emptyTitle: () => t('common.noData'),
  emptyDescription: '',
  errorTitle: () => t('queryState.somethingWentWrong'),
})
</script>

<template>
  <div>
    <!-- Loading -->
    <div v-if="loading">
      <slot name="loading">
        <div class="flex flex-col items-center justify-center py-12">
          <span class="h-8 w-8 animate-spin rounded-full border-3 border-brand border-t-transparent" />
          <p class="mt-3 text-sm text-slate-500">{{ t('common.loading') }}</p>
        </div>
      </slot>
    </div>

    <!-- Error -->
    <div v-else-if="error">
      <slot name="error">
        <div class="flex flex-col items-center justify-center py-12 text-center">
          <div class="mb-3 rounded-full bg-red-50 p-3">
            <svg class="h-6 w-6 text-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 class="text-sm font-semibold text-slate-800">{{ errorTitle }}</h3>
          <p v-if="typeof error === 'string'" class="mt-1 text-xs text-slate-500">{{ error }}</p>
          <div v-if="$slots.actions" class="mt-4">
            <slot name="actions" />
          </div>
        </div>
      </slot>
    </div>

    <!-- Empty -->
    <div v-else-if="empty">
      <slot name="empty">
        <AppEmpty :title="emptyTitle!" :description="emptyDescription" />
      </slot>
    </div>

    <!-- Content -->
    <slot v-else />
  </div>
</template>

<script setup lang="ts">
import { AlertTriangle, Info, AlertCircle, CheckCircle2, Check, LogOut, Trash2, X } from 'lucide-vue-next'
import AppModal from './AppModal.vue'
import AppButton from './AppButton.vue'
import { computed, type Component } from 'vue'
import { t } from '@/shared/i18n'

interface Props {
  show: boolean
  isLoading?: boolean
  title?: string
  description?: string
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'warning' | 'info' | 'success'
  /** Icon nút xác nhận; bỏ trống thì suy ra từ chữ trên nút. */
  confirmIcon?: Component
}

const props = withDefaults(defineProps<Props>(), {
  show: false,
  isLoading: false,
  title: () => t('confirmDialog.confirmAction'),
  description: '',
  confirmText: () => t('confirmDialog.confirm'),
  cancelText: () => t('common.cancel2'),
  variant: 'danger',
})

const emit = defineEmits(['close', 'confirm'])

const resolvedConfirmIcon = computed(() => {
  if (props.confirmIcon) return props.confirmIcon
  if (/x[óo][aá]|x[oó]a/i.test(props.confirmText.normalize('NFC'))) return Trash2
  if (/đăng xuất/i.test(props.confirmText.normalize('NFC'))) return LogOut
  return Check
})

const variantConfig = {
  danger: {
    icon: AlertCircle,
    iconBg: 'bg-rose-50',
    iconColor: 'text-rose-500',
    btnVariant: 'danger' as const,
    animate: 'animate-bounce-short',
  },
  warning: {
    icon: AlertTriangle,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-500',
    btnVariant: 'primary' as const,
    animate: 'animate-pulse',
  },
  info: {
    icon: Info,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-500',
    btnVariant: 'primary' as const,
    animate: '',
  },
  success: {
    icon: CheckCircle2,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-500',
    btnVariant: 'primary' as const,
    animate: '',
  },
}
</script>

<template>
  <AppModal :open="show" size="sm" :aria-label="title" @close="emit('close')">
    <div class="flex flex-col items-center text-center py-4">
      <div
        :class="[
          'w-20 h-20 rounded-3xl flex items-center justify-center mb-6 transition-all',
          variantConfig[variant].iconBg,
          variantConfig[variant].iconColor,
          variantConfig[variant].animate,
        ]"
      >
        <slot name="icon">
          <component :is="variantConfig[variant].icon" :size="40" />
        </slot>
      </div>

      <h3 class="text-2xl font-black text-slate-800 leading-tight mb-2">
        <slot name="title">{{ title }}</slot>
      </h3>

      <p
        v-if="description || $slots.description"
        class="text-slate-500 text-sm px-4 leading-relaxed"
      >
        <slot name="description">{{ description }}</slot>
      </p>
    </div>

    <template #footer>
      <div class="flex flex-col gap-3">
        <AppButton
          :icon="resolvedConfirmIcon"
          :variant="variantConfig[variant].btnVariant"
          size="lg"
          :loading="isLoading"
          class="w-full"
          @click="emit('confirm')"
        >
          {{ isLoading ? t('confirm.processing') : confirmText }}
        </AppButton>

        <AppButton
          :icon="X"
          variant="secondary"
          size="lg"
          :disabled="isLoading"
          class="w-full"
          @click="emit('close')"
        >
          {{ cancelText }}
        </AppButton>
      </div>
    </template>
  </AppModal>
</template>

<style scoped>
@keyframes bounce-short {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-6px);
  }
}

.animate-bounce-short {
  animation: bounce-short 2s ease-in-out infinite;
}
</style>

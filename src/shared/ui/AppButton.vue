<script setup lang="ts">
import type { Component } from 'vue'
import { Loader2 } from 'lucide-vue-next'

/** Nút có chữ. Icon là bắt buộc để mọi nút trong ứng dụng đồng bộ với nhau. */
interface Props {
  icon: Component
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'danger-soft'
  size?: 'sm' | 'md' | 'lg'
  type?: 'button' | 'submit' | 'reset'
  /** Đang xử lý: thay icon bằng vòng xoay và khoá nút. */
  loading?: boolean
  disabled?: boolean
  block?: boolean
  /** Đặt icon sau chữ, dùng cho nút "xem tiếp", "sau". */
  iconEnd?: boolean
}

withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  type: 'button',
  loading: false,
  disabled: false,
  block: false,
  iconEnd: false,
})
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    class="app-btn"
    :class="[`app-btn--${variant}`, `app-btn--${size}`, { 'w-full': block }]"
  >
    <component
      :is="loading ? Loader2 : icon"
      class="app-btn__icon"
      :class="{ 'animate-spin': loading, 'order-last': iconEnd }"
      aria-hidden="true"
    />
    <slot />
  </button>
</template>

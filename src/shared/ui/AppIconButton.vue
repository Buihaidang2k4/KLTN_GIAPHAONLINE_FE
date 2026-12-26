<script setup lang="ts">
import type { Component } from 'vue'
import { Loader2 } from 'lucide-vue-next'

/** Nút chỉ có icon. {@link Props.label} bắt buộc: dùng cho tooltip và trình đọc màn hình. */
interface Props {
  icon: Component
  label: string
  variant?: 'neutral' | 'brand' | 'danger' | 'inverse'
  size?: 'sm' | 'md'
  type?: 'button' | 'submit' | 'reset'
  loading?: boolean
  disabled?: boolean
}

withDefaults(defineProps<Props>(), {
  variant: 'neutral',
  size: 'md',
  type: 'button',
  loading: false,
  disabled: false,
})
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-label="label"
    :aria-busy="loading || undefined"
    :title="label"
    class="app-icon-btn"
    :class="[`app-icon-btn--${variant}`, `app-icon-btn--${size}`]"
  >
    <component
      :is="loading ? Loader2 : icon"
      :class="{ 'animate-spin': loading }"
      aria-hidden="true"
    />
  </button>
</template>

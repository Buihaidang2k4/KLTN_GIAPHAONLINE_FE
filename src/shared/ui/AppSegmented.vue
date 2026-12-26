<script setup lang="ts" generic="T extends string | number | boolean | null | undefined">
import type { Component } from 'vue'

/** Nhóm chọn một trong nhiều (tab, bộ lọc). Thay cho các dãy nút tự dựng ở từng trang. */
interface Option {
  value: T
  label: string
  icon: Component
  count?: number
}

defineProps<{
  modelValue: T
  options: Option[]
  label?: string
}>()

defineEmits<{
  (e: 'update:modelValue', value: T): void
}>()
</script>

<template>
  <div
    role="radiogroup"
    :aria-label="label"
    class="inline-flex max-w-full shrink-0 flex-wrap gap-1 rounded-xl border border-line bg-surface-muted p-1"
  >
    <button
      v-for="option in options"
      :key="String(option.value)"
      type="button"
      role="radio"
      :aria-checked="option.value === modelValue"
      class="inline-flex min-h-9 cursor-pointer items-center justify-center whitespace-nowrap gap-2 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors duration-200"
      :class="option.value === modelValue
        ? 'bg-white text-brand shadow-sm'
        : 'text-ink-muted hover:bg-white/60 hover:text-ink'"
      @click="$emit('update:modelValue', option.value)"
    >
      <component :is="option.icon" class="size-4 shrink-0" aria-hidden="true" />
      {{ option.label }}
      <span
        v-if="option.count !== undefined"
        class="rounded-full bg-brand-soft px-1.5 text-xs text-brand"
      >{{ option.count }}</span>
    </button>
  </div>
</template>

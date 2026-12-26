<script setup lang="ts">
import type { Component } from 'vue'

/** Tiêu đề trang dùng chung: icon, tên trang, mô tả ngắn và các hành động bên phải. */
interface Props {
  title: string
  description?: string
  icon?: Component
}

defineProps<Props>()
</script>

<template>
  <header class="flex flex-col gap-4 border-b border-accent-line pb-4 sm:flex-row sm:items-center sm:justify-between">
    <div class="flex min-w-0 items-center gap-3">
      <span v-if="icon" class="flex size-11 shrink-0 items-center justify-center rounded-full border border-accent-line bg-surface text-brand ring-2 ring-accent-line/40 ring-offset-2 ring-offset-surface">
        <component :is="icon" class="size-6" aria-hidden="true" />
      </span>
      <div class="min-w-0">
        <h1 class="text-2xl font-bold leading-tight tracking-tight text-ink">{{ title }}</h1>
        <p v-if="description" class="mt-1 text-sm leading-relaxed text-ink-muted">{{ description }}</p>
      </div>
    </div>
    <div v-if="$slots.actions" class="flex shrink-0 flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </header>
</template>

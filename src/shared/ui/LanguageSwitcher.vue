<script setup lang="ts">
import { computed } from 'vue'
import { currentLocale, setLocale } from '@/shared/i18n'

const locale = computed(currentLocale)

function select(next: 'vi' | 'en') {
  if (locale.value !== next) setLocale(next)
}
</script>

<template>
  <div class="inline-flex items-center rounded-lg border border-slate-200/80 p-0.5 bg-white/60">
    <button
      type="button"
      :class="[
        'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
        locale === 'vi' ? 'bg-brand text-white' : 'text-slate-600 hover:bg-slate-100',
      ]"
      :aria-pressed="locale === 'vi'"
      @click="select('vi')"
    >
      VI
    </button>
    <button
      type="button"
      :class="[
        'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
        locale === 'en' ? 'bg-brand text-white' : 'text-slate-600 hover:bg-slate-100',
      ]"
      :aria-pressed="locale === 'en'"
      @click="select('en')"
    >
      EN
    </button>
  </div>
</template>

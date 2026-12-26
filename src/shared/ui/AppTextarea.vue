<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue?: string
  label?: string
  error?: string
  id?: string
  placeholder?: string
  disabled?: boolean
  rows?: number
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  rows: 4,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const inputId = computed(() => props.id || `textarea-${Math.random().toString(36).slice(2, 9)}`)

function onInput(event: Event) {
  const target = event.target as HTMLTextAreaElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label
      v-if="label"
      :for="inputId"
      class="text-sm font-medium text-slate-700"
    >
      {{ label }}
    </label>
    <textarea class="app-control"
      :id="inputId"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :rows="rows"
      :class="[
        'w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors resize-y',
        'focus:ring-2 focus:ring-brand/20 focus:border-brand',
        error ? 'border-danger' : 'border-slate-200',
        disabled ? 'bg-slate-50 cursor-not-allowed' : 'bg-white',
      ]"
      @input="onInput"
    />
    <p v-if="error" class="text-xs text-danger">{{ error }}</p>
  </div>
</template>

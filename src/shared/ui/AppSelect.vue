<script setup lang="ts">
import { computed } from 'vue'

interface Option {
  value: string | number
  label: string
}

interface Props {
  modelValue?: string | number
  label?: string
  error?: string
  options: Option[]
  placeholder?: string
  disabled?: boolean
  id?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
}>()

const selectId = computed(() => props.id || `select-${Math.random().toString(36).slice(2, 9)}`)

function onChange(event: Event) {
  const target = event.target as HTMLSelectElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label
      v-if="label"
      :for="selectId"
      class="text-sm font-medium text-slate-700"
    >
      {{ label }}
    </label>
    <select class="app-control"
      :id="selectId"
      :value="modelValue"
      :disabled="disabled"
      :class="[
        'w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors appearance-none',
        'focus:ring-2 focus:ring-brand/20 focus:border-brand',
        error ? 'border-danger' : 'border-slate-200',
        disabled ? 'bg-slate-50 cursor-not-allowed' : 'bg-white',
      ]"
      @change="onChange"
    >
      <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
      <option
        v-for="opt in options"
        :key="opt.value"
        :value="opt.value"
      >
        {{ opt.label }}
      </option>
    </select>
    <p v-if="error" class="text-xs text-danger">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue?: string | number
  label?: string
  error?: string
  type?: string
  id?: string
  placeholder?: string
  disabled?: boolean
  autocomplete?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  modelValue: '',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
}>()

const inputId = computed(() => props.id || `input-${Math.random().toString(36).slice(2, 9)}`)

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', props.type === 'number' ? Number(target.value) : target.value)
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
    <input class="app-control"
      :id="inputId"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :autocomplete="autocomplete"
      :class="[
        'w-full rounded-xl border px-3 py-2 text-sm outline-none transition-colors',
        'focus:ring-2 focus:ring-brand/20 focus:border-brand',
        error ? 'border-danger' : 'border-slate-200',
        disabled ? 'bg-slate-50 cursor-not-allowed' : 'bg-white',
      ]"
      @input="onInput"
    />
    <p v-if="error" class="text-xs text-danger">{{ error }}</p>
  </div>
</template>

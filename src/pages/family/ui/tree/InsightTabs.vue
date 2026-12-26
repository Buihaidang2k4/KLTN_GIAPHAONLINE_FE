<script setup lang="ts">
defineProps<{ options: { value: string; label: string }[] }>()
const model = defineModel<string>({ required: true })
</script>

<template>
    <div class="inline-flex gap-1 rounded-lg border border-line bg-surface-muted p-1" role="tablist">
        <button v-for="option in options" :key="option.value" type="button" role="tab" :aria-selected="model === option.value"
            class="cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold"
            :class="model === option.value ? 'bg-white text-brand shadow-sm' : 'text-ink-muted'"
            @click="model = option.value">{{ option.label }}</button>
    </div>
</template>

<script setup lang="ts">
import { MessageCircle, X } from 'lucide-vue-next'
import AppButton from '@/shared/ui/AppButton.vue'
import { HIGHLIGHTS, type Highlight } from '@/pages/family/model/tree/highlight'
import { t } from '@/shared/i18n'

defineProps<{
    generations: number
    maxGenerations: number
    highlight: Highlight
    matched: number
    /** Các chế độ đang bật, mỗi cái có thể tắt riêng. */
    chips: { key: string; label: string }[]
}>()
const emit = defineEmits<{ generations: [value: number]; highlight: [value: Highlight]; clear: [key: string]; kinship: [] }>()
const value = (event: Event) => (event.target as HTMLSelectElement).value
</script>

<template>
    <div class="flex flex-wrap items-center gap-2 text-sm">
        <select class="app-control !w-auto !rounded-lg !py-1.5 !text-xs font-semibold" :value="generations" :aria-label="t('treePlus.allGenerations')"
            @change="emit('generations', Number(value($event)))">
            <option :value="0">{{ t('treePlus.allGenerations') }}</option>
            <option v-for="n in maxGenerations" :key="n" :value="n">{{ t('treePlus.generationsLimit', { n }) }}</option>
        </select>
        <select class="app-control !w-auto !rounded-lg !py-1.5 !text-xs font-semibold" :value="highlight" :aria-label="t('treePlus.highlight')"
            @change="emit('highlight', value($event) as Highlight)">
            <option v-for="item in HIGHLIGHTS" :key="item.value" :value="item.value">{{ t(item.label) }}</option>
        </select>
        <AppButton :icon="MessageCircle" variant="secondary" size="sm" @click="emit('kinship')">{{ t('treePlus.kinship') }}</AppButton>
        <span v-if="highlight" class="text-ink-muted">{{ t('treePlus.matched', { n: matched }) }}</span>

        <span v-for="chip in chips" :key="chip.key"
            class="inline-flex items-center gap-1 rounded-full bg-brand-soft py-1 pl-3 pr-1 font-medium text-ink">
            {{ chip.label }}
            <button type="button" class="rounded-full p-1 hover:bg-white" :aria-label="t('treePlus.close')" @click="emit('clear', chip.key)">
                <X class="size-3.5" />
            </button>
        </span>
    </div>
</template>

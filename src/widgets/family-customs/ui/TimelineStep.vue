<script setup lang="ts">
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { Package, Trash2, Pencil } from 'lucide-vue-next'
import type { CeremonyTimelineRes } from '@/shared/types/family/ceremony.types';
import { t } from '@/shared/i18n'

interface Props {
    step: CeremonyTimelineRes;
    isLast: boolean;
}

defineProps<Props>();

const emit = defineEmits<{
    edit: [step: CeremonyTimelineRes]
    delete: [stepId: number]
    managePreparations: [step: CeremonyTimelineRes]
}>()

const handleEdit = (step: CeremonyTimelineRes) => {
    emit("edit", step)
}

const handleDelete = (stepId: number) => {
    emit("delete", stepId)
}

const handleManagePreparations = (step: CeremonyTimelineRes) => {
    emit('managePreparations', step)
}

</script>

<template>
    <div
        class="group bg-white rounded-2xl border border-slate-200 p-8 hover:shadow-2xl hover:border-slate-700/30 transition-all flex flex-col gap-6 relative overflow-hidden hover:bg-slate-50/30">

        <!-- PROGRESS DOT AND LINE -->
        <div class="flex gap-6">
            <div class="flex flex-col items-center shrink-0">
                <div
                    class="w-6 h-6 rounded-full border-4 border-slate-700 bg-white ring-8 ring-slate-700/5 group-hover:bg-slate-700 transition-colors shadow-lg">
                </div>
                <div v-if="!isLast" class="w-1 h-24 bg-slate-700/15 rounded-full my-4"></div>
            </div>

            <!-- CONTENT -->
            <div class="grow">
                <div class="flex justify-between items-start mb-6">
                    <div class="flex-1">
                        <p class="text-[10px] font-bold text-slate-700 opacity-70 uppercase tracking-[0.25em] mb-2">{{ t('timelineStep.step0Steporder', { stepOrder: step.stepOrder }) }}</p>
                        <h4
                            class="text-3xl font-bold text-slate-900 group-hover:text-slate-700 transition-colors leading-tight mb-3">
                            {{ step.stepName }}
                        </h4>
                        <p class="text-sm text-slate-600 font-medium leading-relaxed italic">
                            {{ step.stepDescription }}
                        </p>
                    </div>
                    <div
                        class="flex gap-3 opacity-0 group-hover:opacity-100 transition-all translate-y-1 group-hover:translate-y-0 shrink-0">
                        <AppIconButton :icon="Pencil" :label="t('timelineStep.editStep')" variant="brand" size="sm" @click="handleEdit(step)" />
                        <AppIconButton :icon="Trash2" :label="t('timelineStep.deleteStep')" variant="danger" size="sm" @click="handleDelete(step.timelineId)" />
                    </div>
                </div>

                <!-- GUIDELINES -->
                <div
                    class="bg-linear-to-br from-slate-50 to-slate-100/50 p-6 rounded-xl border border-slate-200 mb-6 shadow-sm">
                    <p class="text-slate-700 text-sm leading-relaxed font-medium whitespace-pre-wrap">
                        {{ step.stepGuideline }}
                    </p>
                </div>

                <div class="mb-6 flex">
                    <AppButton :icon="Package" variant="secondary" size="sm" @click="handleManagePreparations(step)">
                        {{ t('timelinePreparation.manageOfferings') }}
                    </AppButton>
                </div>

                <!-- PREPS -->
                <div v-if="step.timelinePreparations?.length" class="space-y-4">
                    <h5 class="text-[11px] font-bold text-slate-700 uppercase tracking-[0.35em]">{{ t('timelineStep.offeringsToPrepareCountItems', { count: step.timelinePreparations.length }) }}</h5>
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div v-for="prep in step.timelinePreparations" :key="prep.preparationId"
                            class="bg-linear-to-br from-white to-slate-50/50 border-2 border-slate-200 p-6 rounded-xl hover:border-slate-700/40 hover:shadow-lg transition-all group/item shadow-sm hover:bg-white">
                            <div class="mb-4 flex items-start justify-between gap-3">
                                <div class="min-w-0 flex-1">
                                    <span
                                        class="block text-lg font-bold leading-tight text-slate-900">{{ prep.itemName }}</span>
                                    <div class="mt-3 flex flex-wrap items-end gap-x-2 gap-y-1">
                                        <span
                                            class="max-w-full break-all text-2xl font-bold tracking-tighter leading-none text-slate-900 md:text-3xl">{{ prep.quantity }}</span>
                                        <span
                                            class="shrink-0 text-[11px] font-bold uppercase tracking-widest text-slate-500">{{ prep.unit }}</span>
                                    </div>
                                </div>
                                <span v-if="prep.required"
                                    class="shrink-0 rounded-lg border-2 border-red-200 bg-red-50 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-widest whitespace-nowrap text-red-700">{{ t('timelineStep.priority') }}</span>
                            </div>

                            <p v-if="prep.note"
                                class="text-xs text-slate-600 italic leading-relaxed border-t-2 border-slate-200 pt-4 mt-4">
                                💡 {{ prep.note }}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

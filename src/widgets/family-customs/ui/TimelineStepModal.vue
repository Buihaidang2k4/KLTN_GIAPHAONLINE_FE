<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import { computed, watch } from 'vue'
import { Save, BookmarkCheck, ArrowLeft, ListOrdered } from 'lucide-vue-next'
import { Field, ErrorMessage, useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import type { CeremonyTimelineReq, CeremonyTimelineRes } from '@/shared/types/family/ceremony.types'
import { t } from '@/shared/i18n'

const props = defineProps<{
    show: boolean
    mode: 'create' | 'update'
    editingStep: CeremonyTimelineRes | null
    isLoading?: boolean
}>()

const emit = defineEmits<{
    close: []
    save: [payload: CeremonyTimelineReq]
}>()

const titleText = computed(() =>
    props.mode === 'update' ? t('timelineStep.updateStep') : t('timelineStep.addANewStep')
)

const validationSchema = toTypedSchema(
    z.object({
        stepName: z
            .string()
            .trim()
            .min(1, t('timelineStep.pleaseEnterTheStepName'))
            .max(255, t('timelineStep.stepNameMustNotExceed')),
        stepDescription: z
            .string()
            .trim()
            .min(1, t('timelineStep.pleaseEnterAShortDescription'))
            .max(500, t('timelineStep.shortDescriptionMustNotExceed')),
        stepGuideline: z
            .string()
            .trim()
            .min(1, t('timelineStep.pleaseEnterDetailedInstructions'))
            .max(2000, t('timelineStep.instructionsMustNotExceed2000'))
    })
)

const getDefaultValues = (): CeremonyTimelineReq => ({
    stepName: '',
    stepDescription: '',
    stepGuideline: ''
})

const getStepValues = (step: CeremonyTimelineRes | null): CeremonyTimelineReq => {
    if (!step) return getDefaultValues()

    return {
        stepName: step.stepName ?? '',
        stepDescription: step.stepDescription ?? '',
        stepGuideline: step.stepGuideline ?? ''
    }
}

const { handleSubmit, resetForm, meta } = useForm({
    initialValues: getDefaultValues(),
    validationSchema
})

watch(
    () => [props.show, props.mode, props.editingStep],
    () => {
        if (!props.show) return

        resetForm({
            values: getStepValues(props.editingStep)
        })
    },
    { immediate: true }
)

const onSubmit = handleSubmit(values => {
    emit('save', values)
})

const handleClose = () => {
    emit('close')
}
</script>

<template>
    <AppModal
        :open="show"
        :title="titleText"
        :subtitle="t('timelineStep.describeEachStepInDetail')"
        :icon="ListOrdered"
        @close="handleClose"
    >
        <!-- Subtle Ornaments -->

        <!-- Header Section -->

        <!-- Form Body -->
        <form @submit.prevent="onSubmit">

            <div class="space-y-4">
                <!-- Tên bước thực hiện -->
                <div class="space-y-1.5">
                    <label class="app-label flex items-center gap-2">
                        <BookmarkCheck :size="14" class="text-amber-600/70" />
                        {{ t('timelineStep.stepName') }} <span class="text-red-400">*</span>
                    </label>
                    <Field name="stepName" type="text" :placeholder="t('timelineStep.exampleIncenseOffering')"
                        validate-on-blur
                        class="app-control w-full" />
                    <ErrorMessage name="stepName" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                </div>

                <!-- Mô tả ngắn -->
                <div class="space-y-1.5">
                    <label class="app-label flex items-center gap-2">
                        {{ t('timelineStep.shortDescription') }} <span class="text-red-400">*</span>
                    </label>
                    <Field name="stepDescription" type="text" :placeholder="t('timelineStep.summariseTheMeaningOfThis')"
                        validate-on-blur
                        class="app-control w-full" />
                    <ErrorMessage name="stepDescription" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                </div>

                <!-- Hướng dẫn chi tiết -->
                <div class="space-y-1.5">
                    <label class="app-label flex items-center gap-2">
                        {{ t('timelineStep.detailedInstructions') }} <span class="text-red-400">*</span>
                    </label>
                    <Field as="textarea" name="stepGuideline" rows="5"
                        :placeholder="t('timelineStep.enterTheStepsPrayersOr')" validate-on-blur
                        class="app-control w-full resize-none" />
                    <ErrorMessage name="stepGuideline" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                </div>
            </div>

            <!-- Action Buttons -->
            <div class="mt-8 flex items-center justify-center gap-3">
                <AppButton :icon="ArrowLeft" variant="secondary" class="flex-1" @click="handleClose">
                    {{ t('common.back') }}
                </AppButton>

                <AppButton :icon="Save" type="submit" :loading="isLoading" :disabled="isLoading || !meta.valid">
                    {{ t('timelineStep.saveThisStep') }}
                </AppButton>
            </div>
        </form>
    </AppModal>
</template>

<style scoped>

.rounded-\[2rem\]::before {
    content: '';
    position: absolute;
    top: 15px;
    left: 15px;
    width: 30px;
    height: 30px;
    border-top: 2px solid rgba(217, 119, 6, 0.08);
    border-left: 2px solid rgba(217, 119, 6, 0.08);
    border-radius: 10px 0 0 0;
    pointer-events: none;
}
</style>

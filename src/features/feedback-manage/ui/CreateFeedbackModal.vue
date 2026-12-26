<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import type { FeedbackReq, FeedbackType } from '@/shared/types/feedback/feedback.types'
import { ErrorMessage, Field, useForm } from 'vee-validate'
import { Send, X, MessageSquarePlus } from 'lucide-vue-next'
import { watch } from 'vue'
import { z } from 'zod'
import { toTypedSchema } from '@vee-validate/zod'
import { t } from '@/shared/i18n'
import { FEEDBACK_TYPE } from '@/shared/constants/type.constants'

const props = defineProps<{
    show: boolean
    isLoading?: boolean
}>()

const emit = defineEmits<{
    submit: [payload: FeedbackReq]
    close: []
}>()

const feedbackTypes: { value: FeedbackType; label: string }[] = [
    { value: FEEDBACK_TYPE.BUG_REPORT, label: t('common.bugReport') },
    { value: FEEDBACK_TYPE.FEATURE_REQUEST, label: t('common.featureRequest') },
    { value: FEEDBACK_TYPE.UI_FEEDBACK, label: t('common.interfaceSuggestion') },
    { value: FEEDBACK_TYPE.OTHER, label: t('ceremonyType.other') }
]

const validationSchema = toTypedSchema(
    z.object({
        type: z
            .string()
            .min(1, t('createFeedback.pleaseSelectAFeedbackType')),
        subject: z
            .string()
            .trim()
            .min(1, t('createFeedback.pleaseEnterASubject'))
            .max(255, t('createFeedback.subjectMustNotExceed255')),
        content: z
            .string()
            .trim()
            .min(1, t('createFeedback.pleaseEnterTheContent'))
            .max(1000, t('createFeedback.contentMustNotExceed1000'))
    })
)

const { handleSubmit, resetForm, meta } = useForm<FeedbackReq>({
    initialValues: {
        type: FEEDBACK_TYPE.OTHER,
        subject: '',
        content: ''
    },
    validationSchema
})

watch(
    () => props.show,
    (show) => {
        if (show) {
            resetForm({
                values: {
                    type: FEEDBACK_TYPE.OTHER,
                    subject: '',
                    content: ''
                }
            })
        }
    }
)

const onSubmit = handleSubmit((values) => {
    emit('submit', {
        type: values.type,
        subject: values.subject.trim(),
        content: values.content.trim()
    })
})

const handleClose = () => {
    if (props.isLoading) return
    emit('close')
}
</script>

<template>
    <AppModal
        :open="show"
        :title="t('common.sendFeedback')"
        :subtitle="t('createFeedback.tellUsYourSuggestionOr')"
        :icon="MessageSquarePlus"
        size="lg"
        @close="handleClose"
    >
        <form id="createFeedbackForm" class="space-y-5" @submit.prevent="onSubmit">
            <div class="space-y-1.5">
                <label class="app-label block">
                    {{ t('createFeedback.feedbackType') }} <span class="text-red-500">*</span>
                </label>
                <Field as="select" name="type" validate-on-blur
                    class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10">
                    <option v-for="item in feedbackTypes" :key="item.value" :value="item.value">
                        {{ item.label }}
                    </option>
                </Field>
                <ErrorMessage name="type" class="block text-xs font-semibold text-red-500" />
            </div>

            <div class="space-y-1.5">
                <label class="app-label block">
                    {{ t('common.subject') }} <span class="text-red-500">*</span>
                </label>
                <Field name="subject" type="text" validate-on-blur :placeholder="t('createFeedback.exampleFamilyTreePhotosFail')"
                    class="app-control w-full" />
                <ErrorMessage name="subject" class="block text-xs font-semibold text-red-500" />
            </div>

            <div class="space-y-1.5">
                <label class="app-label block">
                    {{ t('common.content') }} <span class="text-red-500">*</span>
                </label>
                <Field as="textarea" name="content" rows="6" validate-on-blur
                    :placeholder="t('createFeedback.brieflyDescribeYourFeedback')"
                    class="app-control w-full resize-none" />
                <ErrorMessage name="content" class="block text-xs font-semibold text-red-500" />
            </div>
        </form>

        <template #footer>
            <div class="flex items-center justify-end gap-3">
                <AppButton :icon="X" variant="secondary" :disabled="isLoading" @click="handleClose">
                    {{ t('common.cancel') }}
                </AppButton>
                <AppButton
                    :icon="Send"
                    type="submit"
                    :loading="isLoading"
                    form="createFeedbackForm"
                    :disabled="isLoading || !meta.valid">
                    {{ t('common.sendFeedback') }}
                </AppButton>
            </div>
        </template>
    </AppModal>
</template>


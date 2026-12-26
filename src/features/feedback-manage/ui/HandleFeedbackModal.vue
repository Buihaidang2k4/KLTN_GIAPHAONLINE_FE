<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import type { FeedbackHandleReq, FeedbackRes, FeedbackStatus } from '@/shared/types/feedback/feedback.types'
import { ErrorMessage, Field, useForm } from 'vee-validate'
import { X, Check, Wrench } from 'lucide-vue-next'
import { watch } from 'vue'
import { z } from 'zod'
import { toTypedSchema } from '@vee-validate/zod'
import { t } from '@/shared/i18n'
import { FEEDBACK_STATUS } from '@/shared/constants/type.constants'

const props = defineProps<{
    show: boolean
    feedback?: FeedbackRes | null
    isLoading?: boolean
}>()

const emit = defineEmits<{
    submit: [payload: FeedbackHandleReq]
    close: []
}>()

const statuses: { value: FeedbackStatus; label: string }[] = [
    { value: FEEDBACK_STATUS.PROCESSING, label: t('common.processing') },
    { value: FEEDBACK_STATUS.RESOLVED, label: t('common.resolved') },
    { value: FEEDBACK_STATUS.REJECTED, label: t('common.rejected') },
    { value: FEEDBACK_STATUS.PENDING, label: t('common.pending') }
]

const validationSchema = toTypedSchema(
    z.object({
        status: z.string().min(1, t('handleFeedback.pleaseSelectAStatus')),
        adminResponse: z.string().trim().max(1000, t('handleFeedback.replyMustNotExceed1000')).optional().or(z.literal(''))
    })
)

const { handleSubmit, resetForm, meta } = useForm<FeedbackHandleReq>({
    initialValues: {
        status: FEEDBACK_STATUS.PROCESSING,
        adminResponse: ''
    },
    validationSchema
})

watch(
    () => props.feedback,
    (feedback) => {
        resetForm({
            values: {
                status: feedback?.status === FEEDBACK_STATUS.PENDING ? FEEDBACK_STATUS.PROCESSING : feedback?.status ?? FEEDBACK_STATUS.PROCESSING,
                adminResponse: feedback?.adminResponse ?? ''
            }
        })
    },
    { immediate: true }
)

const onSubmit = handleSubmit((values) => {
    emit('submit', {
        status: values.status,
        adminResponse: values.adminResponse?.trim() || null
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
        :title="t('handleFeedback.handleFeedback')"
        :subtitle="feedback?.subject || t('handleFeedback.updateTheStatusAndThe')"
        :icon="Wrench"
        size="lg"
        @close="handleClose"
    >
        <form id="handleFeedbackForm" class="space-y-5" @submit.prevent="onSubmit">
            <div class="space-y-1.5">
                <label class="app-label block">
                    {{ t('common.status2') }} <span class="text-red-500">*</span>
                </label>
                <Field as="select" name="status" validate-on-blur
                    class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10">
                    <option v-for="item in statuses" :key="item.value" :value="item.value">
                        {{ item.label }}
                    </option>
                </Field>
                <ErrorMessage name="status" class="block text-xs font-semibold text-red-500" />
            </div>

            <div class="space-y-1.5">
                <label class="app-label block">
                    {{ t('handleFeedback.systemReply') }}
                </label>
                <Field as="textarea" name="adminResponse" rows="6" validate-on-blur
                    :placeholder="t('handleFeedback.enterYourReplyToThe')"
                    class="app-control w-full resize-none" />
                <ErrorMessage name="adminResponse" class="block text-xs font-semibold text-red-500" />
            </div>
        </form>

        <template #footer>
            <div class="flex items-center justify-end gap-3">
                <AppButton :icon="X" variant="secondary" :disabled="isLoading" @click="handleClose">
                    {{ t('common.cancel') }}
                </AppButton>
                <AppButton
                    :icon="Check"
                    type="submit"
                    :loading="isLoading"
                    form="handleFeedbackForm"
                    :disabled="isLoading || !meta.valid">
                    {{ t('handleFeedback.save') }}
                </AppButton>
            </div>
        </template>
    </AppModal>
</template>


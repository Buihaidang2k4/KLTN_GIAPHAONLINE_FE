<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import type { FeedbackRes, FeedbackStatus, FeedbackType } from '@/shared/types/feedback/feedback.types'
import { CalendarClock, CheckCircle2, Clock, Mail, MessageSquare, Tag, X } from 'lucide-vue-next'
import { t, localeTag } from '@/shared/i18n'
import { FEEDBACK_STATUS, FEEDBACK_TYPE } from '@/shared/constants/type.constants'

defineProps<{
    show: boolean
    feedback?: FeedbackRes | null
    isLoading?: boolean
}>()

const emit = defineEmits<{
    close: []
}>()

const getTypeLabel = (type?: FeedbackType) => {
    const map: Record<string, string> = {
        [FEEDBACK_TYPE.BUG_REPORT]: t('common.bugReport'),
        [FEEDBACK_TYPE.FEATURE_REQUEST]: t('common.featureRequest'),
        [FEEDBACK_TYPE.UI_FEEDBACK]: t('common.interfaceSuggestion'),
        [FEEDBACK_TYPE.OTHER]: t('ceremonyType.other')
    }

    return type ? map[type] ?? type : t('ceremonyType.other')
}

const getTypeClass = (type?: FeedbackType) => {
    const map: Record<string, string> = {
        [FEEDBACK_TYPE.BUG_REPORT]: 'bg-red-50 text-red-700 ring-red-200',
        [FEEDBACK_TYPE.FEATURE_REQUEST]: 'bg-blue-50 text-blue-700 ring-blue-200',
        [FEEDBACK_TYPE.UI_FEEDBACK]: 'bg-violet-50 text-violet-700 ring-violet-200',
        [FEEDBACK_TYPE.OTHER]: 'bg-slate-50 text-slate-700 ring-slate-200'
    }

    return type ? map[type] ?? map.OTHER : map.OTHER
}

const getStatusLabel = (status?: FeedbackStatus) => {
    const map: Record<string, string> = {
        [FEEDBACK_STATUS.PENDING]: t('common.pending'),
        HANDLED: t('common.resolved'),
        [FEEDBACK_STATUS.REJECTED]: t('common.rejected')
    }

    return status ? map[status] ?? status : t('viewFeedback.notSpecified')
}

const getStatusClass = (status?: FeedbackStatus) => {
    const map: Record<string, string> = {
        [FEEDBACK_STATUS.PENDING]: 'bg-amber-50 text-amber-700 ring-amber-200',
        HANDLED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
        [FEEDBACK_STATUS.REJECTED]: 'bg-red-50 text-red-700 ring-red-200'
    }

    return status ? map[status] ?? 'bg-slate-50 text-slate-700 ring-slate-200' : 'bg-slate-50 text-slate-700 ring-slate-200'
}

const formatDate = (value?: string | null) => {
    if (!value) return t('common.notYet')
    return new Date(value).toLocaleString(localeTag())
}
</script>

<template>
    <AppModal
        :open="show"
        :title="t('viewFeedback.feedbackDetails')"
        :subtitle="t('viewFeedback.feedbackInformationAndHandlingResult')"
        :icon="MessageSquare"
        size="xl"
        @close="emit('close')"
    >
        <div v-if="isLoading" class="flex min-h-80 items-center justify-center">
            <div class="text-center">
                <div class="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-amber-500"></div>
                <p class="mt-4 text-sm font-semibold text-slate-500">{{ t('viewFeedback.loadingFeedbackDetails') }}</p>
            </div>
        </div>

        <div v-else-if="feedback">
            <div class="flex flex-wrap items-center gap-2">
                <span class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black ring-1"
                    :class="getTypeClass(feedback.type)">
                    <Tag :size="13" />
                    {{ getTypeLabel(feedback.type) }}
                </span>
                <span class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black ring-1"
                    :class="getStatusClass(feedback.status)">
                    <CheckCircle2 :size="13" />
                    {{ getStatusLabel(feedback.status) }}
                </span>
            </div>

            <h3 class="mt-4 text-2xl font-black leading-tight text-slate-950">
                {{ feedback.subject }}
            </h3>

            <div class="mt-4 grid gap-3 md:grid-cols-3">
                <div class="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                    <div class="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-slate-400">
                        <Mail :size="14" />
                        Email
                    </div>
                    <p class="mt-2 break-all text-sm font-bold text-slate-700">{{ feedback.email || t('viewFeedback.none') }}</p>
                </div>
                <div class="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                    <div class="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-slate-400">
                        <CalendarClock :size="14" />
                        {{ t('common.sentOn') }}
                    </div>
                    <p class="mt-2 text-sm font-bold text-slate-700">{{ formatDate(feedback.createdAt) }}</p>
                </div>
                <div class="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                    <div class="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-slate-400">
                        <Clock :size="14" />
                        {{ t('viewFeedback.handledOn') }}
                    </div>
                    <p class="mt-2 text-sm font-bold text-slate-700">{{ formatDate(feedback.resolvedAt) }}</p>
                </div>
            </div>

            <div class="mt-5 grid gap-5 md:grid-cols-2">
                <div class="rounded-2xl border border-slate-200 bg-white p-5">
                    <h4 class="text-sm font-black uppercase tracking-wide text-slate-500">{{ t('viewFeedback.feedbackContent') }}</h4>
                    <p class="mt-3 whitespace-pre-line text-sm font-medium leading-7 text-slate-700">
                        {{ feedback.content }}
                    </p>
                </div>

                <div class="rounded-2xl border border-slate-200 bg-white p-5">
                    <h4 class="text-sm font-black uppercase tracking-wide text-slate-500">{{ t('handleFeedback.systemReply') }}</h4>
                    <p class="mt-3 whitespace-pre-line text-sm font-medium leading-7 text-slate-700">
                        {{ feedback.adminResponse || t('viewFeedback.noReplyFromTheSystem') }}
                    </p>
                </div>
            </div>
        </div>

        <div v-else class="flex min-h-80 flex-col items-center justify-center text-center">
            <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                <MessageSquare :size="26" />
            </div>
            <p class="mt-4 text-sm font-bold text-slate-600">{{ t('viewFeedback.feedbackNotFound') }}</p>
        </div>

        <template #footer>
            <div class="flex items-center justify-end gap-3">
                <AppButton :icon="X" variant="secondary" @click="emit('close')">
                    {{ t('common.close') }}
                </AppButton>
            </div>
        </template>
    </AppModal>
</template>


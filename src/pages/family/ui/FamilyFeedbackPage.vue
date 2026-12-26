<script setup lang="ts">
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppPagination from '@/shared/ui/AppPagination.vue';
import CreateFeedbackModel from '@/features/feedback-manage/ui/CreateFeedbackModal.vue';
import ViewFeedbackModel from '@/features/feedback-manage/ui/ViewFeedbackModal.vue';
import { usePagination } from '@/shared/composables/common/usePagination';
import { useCreateFeedbackMutation, useDeleteFeedbackMutation, useFeedbackQuery, useFeedbacksByAccountQuery } from '@/entities/feedback/api/useFeedbacks';
import type { FeedbackReq, FeedbackType } from '@/shared/types/feedback/feedback.types';
import { useDebounce } from '@vueuse/core';
import { Eye, MessageSquare, Plus, Search, Trash2, Send } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue';
import { useConfirmDialog } from '@/shared/composables/useConfirmDialog';
import ConfirmForm from '@/shared/ui/ConfirmForm.vue';
import { t, localeTag } from '@/shared/i18n'
import { FEEDBACK_STATUS, FEEDBACK_TYPE } from '@/shared/constants/type.constants'

const keyword = ref('');
const useDebounceKeyword = useDebounce(keyword, 500);
const isOpenModel = ref(false);
const isOpenViewModel = ref(false);
const selectedFeedbackId = ref<number | null>(null);

const {
    pagination,
    currentPage,
    hasNextPage,
    hasPrevPage,
    nextPage,
    prevPage,
    setTotalPages
} = usePagination(6, 0);


const normalizedParams = computed(() => ({
    subject: useDebounceKeyword.value,
    page: pagination.page,
    size: pagination.size
}));

const feedbackQuery = useFeedbacksByAccountQuery(normalizedParams);
const { data: feedbackData, isLoading } = feedbackQuery;
const { mutate: createFeedback, isPending: isCreatingFeedback } = useCreateFeedbackMutation();
const { mutate: deleteFeedback, isPending: isDeletingFeedback } = useDeleteFeedbackMutation();
const { data: feedbackById, isLoading: isLoadingFeedbackDetail } = useFeedbackQuery(selectedFeedbackId);
const {
    show: showConfirm,
    isLoading: isConfirmLoading,
    title: confirmTitle,
    description: confirmDescription,
    confirmText,
    cancelText,
    variant: confirmVariant,
    askConfirm,
    onConfirm: onConfirmDialog,
    onClose: onCloseConfirm,
} = useConfirmDialog();

const feedbacks = computed(() => feedbackData.value?.data?.items ?? []);
const totalElements = computed(() => feedbackData.value?.data?.totalElements ?? 0);
const selectedFeedback = computed(() => feedbackById.value?.data ?? null);

watch(
    () => feedbackData.value?.data?.totalPages,
    (total) => {
        setTotalPages(total || 0);
    },
    { immediate: true }
);


const openModel = () => {
    isOpenModel.value = true;
};

const closeModel = () => {
    isOpenModel.value = false;
};

const openViewModel = (feedbackId: number) => {
    selectedFeedbackId.value = feedbackId;
    isOpenViewModel.value = true;
};

const closeViewModel = () => {
    isOpenViewModel.value = false;
    selectedFeedbackId.value = null;
};

const submitFeedback = (payload: FeedbackReq) => {
    createFeedback(payload, {
        onSuccess: () => {
            isOpenModel.value = false;
            feedbackQuery.refetch();
        }
    });
};

const handleDeleteFeedback = async (feedbackId: number) => {
    const ok = await askConfirm({
        title: t('common.confirmDeletion'),
        description: t('familyFeedback.areYouSureYouWant'),
        confirmText: t('common.delete'),
        variant: 'danger',
    });
    if (!ok) return;

    deleteFeedback(feedbackId, {
        onSuccess: () => {
            feedbackQuery.refetch();
        }
    });
};

const getTypeLabel = (type: FeedbackType) => {
    const map: Record<string, string> = {
        [FEEDBACK_TYPE.BUG_REPORT]: t('common.bugReport'),
        [FEEDBACK_TYPE.FEATURE_REQUEST]: t('common.featureRequest'),
        [FEEDBACK_TYPE.UI_FEEDBACK]: t('common.interfaceSuggestion'),
        [FEEDBACK_TYPE.OTHER]: t('ceremonyType.other')
    };

    return map[type] ?? type;
};

const getTypeClass = (type: FeedbackType) => {
    const map: Record<string, string> = {
        [FEEDBACK_TYPE.BUG_REPORT]: 'bg-red-50 text-red-700 ring-red-200',
        [FEEDBACK_TYPE.FEATURE_REQUEST]: 'bg-blue-50 text-blue-700 ring-blue-200',
        [FEEDBACK_TYPE.UI_FEEDBACK]: 'bg-violet-50 text-violet-700 ring-violet-200',
        [FEEDBACK_TYPE.OTHER]: 'bg-slate-50 text-slate-700 ring-slate-200'
    };

    return map[type] ?? 'bg-slate-50 text-slate-700 ring-slate-200';
};

const getStatusLabel = (status: number) => {
    const map: Record<string, string> = {
        [FEEDBACK_STATUS.PENDING]: t('common.pending'),
        HANDLED: t('common.resolved'),
        [FEEDBACK_STATUS.REJECTED]: t('common.rejected')
    };

    return map[status] ?? status;
};

const getStatusClass = (status: number) => {
    const map: Record<string, string> = {
        [FEEDBACK_STATUS.PENDING]: 'bg-amber-50 text-amber-700 ring-amber-200',
        HANDLED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
        [FEEDBACK_STATUS.REJECTED]: 'bg-red-50 text-red-700 ring-red-200'
    };

    return map[status] ?? 'bg-slate-50 text-slate-700 ring-slate-200';
};
</script>

<template>
    <div class="min-h-screen bg-slate-50/70 p-4 md:p-8">
        <div class="mx-auto max-w-7xl space-y-6">
            <PageHeader
                :title="t('familyFeedback.myFeedback')"
                :description="t('familyFeedback.trackTheFeedbackYouHave')"
                :icon="MessageSquare"
            >
                <template #actions>
                    <AppButton :icon="Plus" @click="openModel">
                        {{ t('familyFeedback.sendFeedbackToTheSystem') }}
                    </AppButton>
                </template>
            </PageHeader>

            <div class="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
                <div class="relative">
                    <Search :size="18"
                        class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input v-model="keyword" type="text" :placeholder="t('familyFeedback.searchBySubject')"
                        class="app-control w-full pl-11" />
                </div>

                <div
                    class="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 shadow-sm">
                    {{ t('familyFeedback.total') }} <span class="text-slate-950">{{ totalElements }}</span> {{ t('familyFeedback.feedbackEntries') }}
                </div>
            </div>

            <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div v-if="isLoading" class="flex min-h-72 items-center justify-center">
                    <div class="text-center">
                        <div
                            class="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-amber-500">
                        </div>
                        <p class="mt-4 text-sm font-semibold text-slate-500">{{ t('familyFeedback.loadingFeedback') }}</p>
                    </div>
                </div>

                <div v-else-if="feedbacks.length === 0"
                    class="flex min-h-72 flex-col items-center justify-center px-6 text-center">
                    <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                        <MessageSquare :size="26" />
                    </div>
                    <h2 class="mt-4 text-lg font-black text-slate-900">{{ t('familyFeedback.noFeedbackYet') }}</h2>
                    <p class="mt-1 max-w-md text-sm font-medium text-slate-500">
                        {{ t('familyFeedback.onceYouSendFeedbackThe') }}
                    </p>
                    <AppButton :icon="Send" class="mt-5" @click="openModel">
                        {{ t('common.sendFeedback') }}
                    </AppButton>
                </div>

                <div v-else class="overflow-x-auto max-w-full">
                    <table v-stack-table class="w-full min-w-230 text-left">
                        <thead class="bg-slate-50 text-xs font-black uppercase tracking-wide text-slate-500">
                            <tr>
                                <th class="w-20 px-5 py-4">STT</th>
                                <th class="px-5 py-4">{{ t('common.subject') }}</th>
                                <th class="px-5 py-4">{{ t('common.type') }}</th>
                                <th class="px-5 py-4">{{ t('common.content') }}</th>
                                <th class="px-5 py-4">{{ t('common.sentOn') }}</th>
                                <th class="px-5 py-4">{{ t('common.status2') }}</th>
                                <th class="px-5 py-4">{{ t('familyFeedback.systemReply') }}</th>
                                <th class="px-5 py-4 text-right">{{ t('common.actions') }}</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            <tr v-for="(feedback, index) in feedbacks" :key="feedback.feedbackId"
                                class="transition hover:bg-amber-50/30">
                                <td class="px-5 py-4 text-sm font-bold text-slate-500">
                                    {{ index + 1 + currentPage * pagination.size }}
                                </td>
                                <td class="max-w-55 px-5 py-4">
                                    <p class="truncate text-sm font-black text-slate-900">{{ feedback.subject }}</p>
                                </td>
                                <td class="px-5 py-4">
                                    <span
                                        class="inline-flex rounded-full px-3 py-1 text-xs font-black ring-1 whitespace-nowrap"
                                        :class="getTypeClass(feedback.type)">
                                        {{ getTypeLabel(feedback.type) }}
                                    </span>
                                </td>
                                <td class="max-w-70 px-5 py-4">
                                    <p class="line-clamp-2 text-sm font-medium leading-6 text-slate-600">
                                        {{ feedback.content }}
                                    </p>
                                </td>
                                <td class="px-5 py-4 text-sm font-semibold text-slate-600">
                                    {{ new Date(feedback.createdAt).toLocaleDateString(localeTag()) }}
                                </td>
                                <td class="px-5 py-4">
                                    <span
                                        class="inline-flex rounded-full px-3 py-1 text-xs font-black ring-1 whitespace-nowrap"
                                        :class="getStatusClass(feedback.status)">
                                        {{ getStatusLabel(feedback.status) }}
                                    </span>
                                </td>
                                <td class="max-w-65 px-5 py-4">
                                    <p class="line-clamp-2 text-sm font-medium leading-6 text-slate-600">
                                        {{ feedback.adminResponse || t('familyFeedback.noFeedbackYet') }}
                                    </p>
                                </td>
                                <td class="px-5 py-4 text-right">
                                    <div class="flex flex-wrap items-center justify-end gap-2">
                                        <AppButton :icon="Eye" variant="secondary" size="sm" @click="openViewModel(feedback.feedbackId)">
                                            {{ t('familyFeedback.view') }}
                                        </AppButton>
                                        <AppButton
                                            :icon="Trash2"
                                            variant="danger-soft"
                                            size="sm"
                                            :disabled="isDeletingFeedback"
                                            @click="handleDeleteFeedback(feedback.feedbackId)">
                                            {{ t('common.delete') }}
                                        </AppButton>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div v-if="feedbacks.length > 0" class="flex justify-end">
                <AppPagination :page="pagination.page" :total-pages="pagination.totalPages" :has-next="hasNextPage"
                    :has-prev="hasPrevPage" @next="nextPage" @prev="prevPage" />
            </div>
        </div>

        <CreateFeedbackModel :show="isOpenModel" :is-loading="isCreatingFeedback" @close="closeModel"
            @submit="submitFeedback" />

        <ViewFeedbackModel :show="isOpenViewModel" :feedback="selectedFeedback" :is-loading="isLoadingFeedbackDetail"
            @close="closeViewModel" />

        <ConfirmForm
            :show="showConfirm"
            :is-loading="isConfirmLoading"
            :title="confirmTitle"
            :description="confirmDescription"
            :confirm-text="confirmText"
            :cancel-text="cancelText"
            :variant="confirmVariant"
            @close="onCloseConfirm"
            @confirm="onConfirmDialog"
        />
    </div>

</template>



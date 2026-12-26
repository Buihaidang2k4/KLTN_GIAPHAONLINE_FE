<script setup lang="ts">
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppPagination from '@/shared/ui/AppPagination.vue'
import HandleFeedbackModel from '@/features/feedback-manage/ui/HandleFeedbackModal.vue'
import ViewFeedbackModel from '@/features/feedback-manage/ui/ViewFeedbackModal.vue'
import { usePagination } from '@/shared/composables/common/usePagination'
import {
  useFeedbackQuery,
  useFeedbacksQuery,
  useHandleFeedbackMutation
} from '@/entities/feedback/api/useFeedbacks'
import type { FeedbackHandleReq, FeedbackStatus, FeedbackType } from '@/shared/types/feedback/feedback.types'
import { useDebounce } from '@vueuse/core'
import { CheckCircle2, Eye, MessageSquare, Search, Wrench } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import { t, localeTag } from '@/shared/i18n'
import { FEEDBACK_STATUS, FEEDBACK_TYPE } from '@/shared/constants/type.constants'

const keyword = ref('')
const debouncedKeyword = useDebounce(keyword, 500)
const selectedFeedbackId = ref<number | null>(null)
const isOpenViewModel = ref(false)
const isOpenHandleModel = ref(false)

const {
  pagination,
  currentPage,
  hasNextPage,
  hasPrevPage,
  nextPage,
  prevPage,
  setTotalPages
} = usePagination(10, 0)

const normalizedParams = computed(() => ({
  keyword: debouncedKeyword.value,
  page: pagination.page,
  size: pagination.size
}))

const feedbackQuery = useFeedbacksQuery(normalizedParams)
const { data: feedbackData, isLoading } = feedbackQuery
const { data: feedbackById, isLoading: isLoadingFeedbackDetail } = useFeedbackQuery(selectedFeedbackId)
const { mutate: handleFeedback, isPending: isHandlingFeedback } = useHandleFeedbackMutation()

const feedbacks = computed(() => feedbackData.value?.data?.items ?? [])
const totalElements = computed(() => feedbackData.value?.data?.totalElements ?? 0)
const selectedFeedback = computed(() => feedbackById.value?.data ?? null)

watch(
  () => feedbackData.value?.data?.totalPages,
  (total) => {
    setTotalPages(total || 0)
  },
  { immediate: true }
)

const openViewModel = (feedbackId: number) => {
  selectedFeedbackId.value = feedbackId
  isOpenViewModel.value = true
}

const closeViewModel = () => {
  isOpenViewModel.value = false
  selectedFeedbackId.value = null
}

const openHandleModel = (feedbackId: number) => {
  selectedFeedbackId.value = feedbackId
  isOpenHandleModel.value = true
}

const closeHandleModel = () => {
  isOpenHandleModel.value = false
  selectedFeedbackId.value = null
}

const submitHandleFeedback = (payload: FeedbackHandleReq) => {
  if (!selectedFeedbackId.value) return

  handleFeedback(
    {
      feedbackId: selectedFeedbackId.value,
      data: payload
    },
    {
      onSuccess: () => {
        isOpenHandleModel.value = false
        feedbackQuery.refetch()
      }
    }
  )
}

const getTypeLabel = (type: FeedbackType) => {
  const map: Record<string, string> = {
    [FEEDBACK_TYPE.BUG_REPORT]: t('common.bugReport'),
    [FEEDBACK_TYPE.FEATURE_REQUEST]: t('common.featureRequest'),
    [FEEDBACK_TYPE.UI_FEEDBACK]: t('common.interfaceSuggestion'),
    [FEEDBACK_TYPE.OTHER]: t('ceremonyType.other')
  }

  return map[type] ?? type
}

const getTypeClass = (type: FeedbackType) => {
  const map: Record<string, string> = {
    [FEEDBACK_TYPE.BUG_REPORT]: 'bg-red-50 text-red-700 ring-red-200',
    [FEEDBACK_TYPE.FEATURE_REQUEST]: 'bg-blue-50 text-blue-700 ring-blue-200',
    [FEEDBACK_TYPE.UI_FEEDBACK]: 'bg-violet-50 text-violet-700 ring-violet-200',
    [FEEDBACK_TYPE.OTHER]: 'bg-slate-50 text-slate-700 ring-slate-200'
  }

  return map[type] ?? 'bg-slate-50 text-slate-700 ring-slate-200'
}

const getStatusLabel = (status: FeedbackStatus) => {
  const map: Record<string, string> = {
    [FEEDBACK_STATUS.PENDING]: t('common.pending'),
    [FEEDBACK_STATUS.PROCESSING]: t('common.processing'),
    [FEEDBACK_STATUS.RESOLVED]: t('common.resolved'),
    [FEEDBACK_STATUS.REJECTED]: t('common.rejected')
  }

  return map[status] ?? status
}

const getStatusClass = (status: FeedbackStatus) => {
  const map: Record<string, string> = {
    [FEEDBACK_STATUS.PENDING]: 'bg-slate-50 text-slate-600 ring-slate-200',
    [FEEDBACK_STATUS.PROCESSING]: 'bg-amber-50 text-amber-700 ring-amber-200',
    [FEEDBACK_STATUS.RESOLVED]: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    [FEEDBACK_STATUS.REJECTED]: 'bg-red-50 text-red-700 ring-red-200'
  }

  return map[status] ?? 'bg-slate-50 text-slate-700 ring-slate-200'
}
</script>

<template>
  <div class="bg-slate-50/70">
    <div class="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
      <PageHeader
          :title="t('system.nav.feedbacks')"
          :description="t('dashboardFeedbacks.viewTrackAndHandleThe')"
          :icon="MessageSquare"
      >
          <template #actions>
              <div
                class="inline-flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-black text-emerald-700 ring-1 ring-emerald-100">
                <CheckCircle2 :size="18" />
                {{ t('dashboardFeedbacks.totalTotalelementsFeedbackEntries', { totalElements }) }}
              </div>
          </template>
      </PageHeader>

      <div class="relative">
        <Search :size="18" class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input v-model="keyword" type="text" :placeholder="t('familyFeedback.searchBySubject')"
          class="app-control w-full pl-11" />
      </div>

      <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div v-if="isLoading" class="flex min-h-72 items-center justify-center">
          <div class="text-center">
            <div class="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-500">
            </div>
            <p class="mt-4 text-sm font-semibold text-slate-500">{{ t('familyFeedback.loadingFeedback') }}</p>
          </div>
        </div>

        <div v-else-if="feedbacks.length === 0"
          class="flex min-h-72 flex-col items-center justify-center px-6 text-center">
          <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <MessageSquare :size="26" />
          </div>
          <h2 class="mt-4 text-lg font-black text-slate-900">{{ t('dashboardFeedbacks.noFeedback') }}</h2>
          <p class="mt-1 max-w-md text-sm font-medium text-slate-500">
            {{ t('dashboardFeedbacks.theFeedbackListWillAppear') }}
          </p>
        </div>

        <div v-else class="overflow-x-auto rounded-2xl">
          <table v-stack-table class="w-full text-left text-sm">
            <thead class="sticky top-0 bg-slate-50 text-xs font-black uppercase tracking-wide text-slate-500">
              <tr>
                <th class="whitespace-nowrap px-4 py-4 sm:px-5">STT</th>
                <th class="whitespace-nowrap px-4 py-4 sm:px-5">{{ t('dashboardFeedbacks.sender') }}</th>
                <th class="hidden px-4 py-4 sm:px-5 lg:table-cell">{{ t('common.subject') }}</th>
                <th class="hidden px-4 py-4 sm:px-5 xl:table-cell">{{ t('common.type') }}</th>
                <th class="hidden px-4 py-4 sm:px-5 xl:table-cell">{{ t('common.content') }}</th>
                <th class="hidden px-4 py-4 sm:px-5 md:table-cell">{{ t('common.sentOn') }}</th>
                <th class="whitespace-nowrap px-4 py-4 sm:px-5">{{ t('common.status2') }}</th>
                <th class="hidden px-4 py-4 sm:px-5 lg:table-cell">{{ t('family.nav.feedback') }}</th>
                <th class="whitespace-nowrap px-4 py-4 text-right sm:px-5">{{ t('common.actions') }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="(feedback, index) in feedbacks" :key="feedback.feedbackId"
                class="transition hover:bg-emerald-50/30">
                <td class="whitespace-nowrap px-4 py-4 text-xs font-bold text-slate-500 sm:px-5 sm:text-sm">
                  {{ index + 1 + currentPage * pagination.size }}
                </td>
                <td class="truncate px-4 py-4 text-xs font-semibold text-slate-600 sm:px-5 sm:text-sm">
                  {{ feedback.email || t('viewFeedback.none') }}
                </td>
                <td
                  class="hidden truncate px-4 py-4 text-xs font-black text-slate-900 sm:px-5 lg:table-cell lg:text-sm">
                  {{ feedback.subject }}
                </td>
                <td class="hidden whitespace-nowrap px-4 py-4 sm:px-5 xl:table-cell">
                  <span class="inline-flex rounded-full px-2 py-1 text-xs font-black ring-1"
                    :class="getTypeClass(feedback.type)">
                    {{ getTypeLabel(feedback.type) }}
                  </span>
                </td>
                <td class="hidden px-4 py-4 sm:px-5 xl:table-cell">
                  <p class="line-clamp-1 text-xs font-medium text-slate-600 lg:line-clamp-2">
                    {{ feedback.content }}
                  </p>
                </td>
                <td
                  class="hidden whitespace-nowrap px-4 py-4 text-xs font-semibold text-slate-600 sm:px-5 md:table-cell">
                  {{ new Date(feedback.createdAt).toLocaleDateString(localeTag()) }}
                </td>
                <td class="whitespace-nowrap px-4 py-4 sm:px-5">
                  <span class="inline-flex rounded-full px-2 py-1 text-xs font-black ring-1"
                    :class="getStatusClass(feedback.status)">
                    {{ getStatusLabel(feedback.status) }}
                  </span>
                </td>
                <td class="hidden px-4 py-4 sm:px-5 lg:table-cell">
                  <p class="line-clamp-1 text-xs font-medium text-slate-600 lg:line-clamp-2">
                    {{ feedback.adminResponse || t('common.notYet') }}
                  </p>
                </td>
                <td class="px-4 py-4 sm:px-5">
                  <div class="flex flex-col justify-end gap-1.5 sm:flex-row sm:gap-2">
                    <AppButton :icon="Eye" variant="secondary" size="sm" @click="openViewModel(feedback.feedbackId)">
                        <span class="hidden sm:inline">{{ t('familyFeedback.view') }}</span>
                    </AppButton>
                    <AppButton
                        :icon="Wrench"
                        size="sm"
                        :disabled="isHandlingFeedback"
                        @click="openHandleModel(feedback.feedbackId)">
                        <span class="hidden sm:inline">{{ t('dashboardFeedbacks.handle') }}</span>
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

    <ViewFeedbackModel :show="isOpenViewModel" :feedback="selectedFeedback" :is-loading="isLoadingFeedbackDetail"
      @close="closeViewModel" />

    <HandleFeedbackModel :show="isOpenHandleModel" :feedback="selectedFeedback"
      :is-loading="isLoadingFeedbackDetail || isHandlingFeedback" @close="closeHandleModel"
      @submit="submitHandleFeedback" />
  </div>
</template>

<script setup lang="ts">
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppSwitch from '@/shared/ui/AppSwitch.vue'
import AppSegmented from '@/shared/ui/AppSegmented.vue'
import { ACTIVE, INACTIVE, type ActiveFlag } from '@/shared/types/active-flag'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { ref, computed, watch } from 'vue'
import { Plus, Search, Trash2, Pencil, CirclePause, CirclePlay, List, Package } from 'lucide-vue-next'
import {
  useSubscriptionPlansQuery,
  useCreateSubscriptionPlanMutation,
  useUpdateSubscriptionPlanMutation,
  useDeleteSubscriptionPlanMutation,
  useToggleActiveSubscriptionPlanMutation
} from "@/entities/subscription/api/useSubscriptionPlan"
import { usePagination } from '@/shared/composables/common/usePagination'
import { useConfirmDialog } from '@/shared/composables/useConfirmDialog'
import AppPagination from '@/shared/ui/AppPagination.vue'
import ConfirmForm from '@/shared/ui/ConfirmForm.vue'
import CreateSubscriptionPlanModal from '@/features/subscription-plan-manage/ui/CreateSubscriptionPlanModal.vue'
import UpdateSubscriptionPlanModal from '@/features/subscription-plan-manage/ui/UpdateSubscriptionPlanModal.vue'
import type { SubscriptionPlanReq, SubscriptionPlanRes } from '@/shared/types/family/subscription.types'
import { formatMoney } from '@/shared/utils/format-money'
import { formatDate } from '@/shared/utils/format-date'
import { notify } from '@/shared/utils/notify'
import { t } from '@/shared/i18n'

// Search and Filter States
const keyword = ref('')
const isActive = ref<ActiveFlag | undefined>(undefined)

const STATUS_FILTERS = [
  { value: undefined, label: t('common.all'), icon: List },
  { value: ACTIVE, label: t('dashboardSubscriptions.running'), icon: CirclePlay },
  { value: INACTIVE, label: t('dashboardSubscriptions.paused'), icon: CirclePause },
]

// usePagination
const {
  pagination,
  currentPage,
  hasNextPage,
  hasPrevPage,
  nextPage,
  prevPage,
  setTotalPages
} = usePagination(10, 0)

const queryParams = computed(() => ({
  keyword: keyword.value,
  isActive: isActive.value,
  page: pagination.page,
  size: pagination.size,
  sort: 'createdAt,desc'
}))

// Fetch Data
const { data: plansData, isLoading } = useSubscriptionPlansQuery(queryParams);

const plans = computed<SubscriptionPlanRes[]>(() => plansData.value?.data?.items || [])
const totalElements = computed(() => plansData.value?.data?.totalElements || 0)

watch(
  () => plansData.value?.data?.totalPages,
  (total) => setTotalPages(total || 0),
  { immediate: true }
)

// Reset page when search or filters change
watch([keyword, isActive], () => {
  pagination.page = 0
})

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
} = useConfirmDialog()

// UI States for Modals
const isCreateModalOpen = ref(false)
const isUpdateModalOpen = ref(false)
const selectedPlan = ref<SubscriptionPlanRes | null>(null)

// Mutations
const createMutation = useCreateSubscriptionPlanMutation()
const updateMutation = useUpdateSubscriptionPlanMutation()
const deleteMutation = useDeleteSubscriptionPlanMutation()
const toggleActiveMutation = useToggleActiveSubscriptionPlanMutation()

const handleEdit = (plan: SubscriptionPlanRes) => {
  selectedPlan.value = plan
  isUpdateModalOpen.value = true
}

const handleCreateNew = () => {
  isCreateModalOpen.value = true
}

const handleCreatePlan = async (data: SubscriptionPlanReq) => {
  try {
    await createMutation.mutateAsync(data,
      {
        onSuccess: () => notify.success(t('notify.info'), t('dashboardSubscriptions.planAdded')),
        onError: () => notify.error(t('notify.info'), t('dashboardSubscriptions.planCodeAlreadyExists'))
      }
    )

    isCreateModalOpen.value = false
  } catch (error) {
    console.error('Lỗi khi tạo gói:', error)
  }
}

const handleUpdatePlan = async ({ planId, data }: { planId: number; data: SubscriptionPlanReq }) => {
  try {
    await updateMutation.mutateAsync({ planId, data },
      {
        onSuccess: () => notify.success(t('notify.info'), t('dashboardSubscriptions.planUpdated')),
        onError: (error) => notify.error(t('notify.info'), error.message)
      })
    isUpdateModalOpen.value = false
    selectedPlan.value = null
  } catch (error) {
    console.error('Lỗi khi cập nhật gói:', error)
  }
}

const toggleStatus = async (plan: SubscriptionPlanRes) => {
  try {
    await toggleActiveMutation.mutateAsync(plan.subscriptionPlanId, {
      onSuccess: () => notify.success(t('notify.info'), t('dashboardSubscriptions.planStatusChanged')),
      onError: (error) => notify.error(t('notify.info'), error.message || t('dashboardSubscriptions.couldNotChangeTheStatus'))
    })
  } catch (error) {
    console.error('Lỗi khi đổi trạng thái gói:', error)
  }
}

const handleDelete = async (plan: SubscriptionPlanRes) => {
  const ok = await askConfirm({
    title: t('common.confirmDeletion'),
    description: t('dashboardSubscriptions.areYouSureYouWant', { namePlan: plan.namePlan }),
    confirmText: t('common.delete'),
    variant: 'danger',
  })
  if (!ok) return
  try {
    await deleteMutation.mutateAsync(plan.subscriptionPlanId, {
      onSuccess: () => notify.success(t('notify.info'), t('dashboardSubscriptions.planDeleted')),
      onError: (error) => notify.error(t('notify.info'), error.message || t('dashboardSubscriptions.thisPlanIsAlreadyIn'))
    })
  } catch (error) {
    console.error('Lỗi khi xóa gói:', error)
  }
}


</script>

<template>
  <div class="min-h-screen bg-slate-50 p-2 sm:p-6 ">
    <div class="max-w-[1400px] mx-auto">

      <!-- Header Section -->
      <PageHeader
          :title="t('dashboardSubscriptions.servicePlanList')"
          :description="t('dashboardSubscriptions.managePlansSetPricesAnd')"
          :icon="Package"
          class="mb-8"
      >
          <template #actions>
              <div class="flex items-center gap-3">
                <AppButton :icon="Plus" @click="handleCreateNew">
                    {{ t('dashboardSubscriptions.createNewPlan') }}
                </AppButton>
              </div>
          </template>
      </PageHeader>

      <!-- Controls Row -->
      <div
        class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div class="relative w-full md:w-96">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" :size="18" />
          <input v-model="keyword" @input="currentPage = 0" type="text" :placeholder="t('dashboardSubscriptions.searchByPlanNameOr')"
            class="app-control w-full pl-10" />
        </div>

        <AppSegmented class="shrink-0"
            v-model="isActive"
            :label="t('dashboardSubscriptions.filterByStatus')"
            :options="STATUS_FILTERS"
        />
      </div>

      <!-- Table Section -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table v-stack-table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50/50 border-b border-slate-200">
                <th class="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-wider">{{ t('dashboardSubscriptions.planCode') }}</th>
                <th class="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-wider">{{ t('dashboardSubscriptions.planNameDescription') }}
                </th>
                <th class="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-wider">{{ t('dashboardSubscriptions.listPrice') }}</th>
                <th class="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-wider">{{ t('dashboardSubscriptions.cycle') }}</th>
                <th class="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-wider text-center">{{ t('dashboardSubscriptions.moduleLimits') }}</th>
                <th class="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-wider">{{ t('dashboardSubscriptions.createdOn') }}</th>
                <th class="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-wider">{{ t('common.status2') }}</th>
                <th class="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-wider text-right">{{ t('common.actions') }}
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-if="isLoading">
                <td colspan="8" class="px-6 py-10 text-center text-slate-400">
                  <div class="flex items-center justify-center gap-2">
                    <div class="w-5 h-5 border-2 border-brand border-t-transparent rounded-full animate-spin">
                    </div>
                    {{ t('common.loadingData') }}
                  </div>
                </td>
              </tr>
              <tr v-else-if="plans.length === 0">
                <td colspan="8" class="px-6 py-10 text-center text-slate-400">
                  {{ t('dashboardSubscriptions.noServicePlansFound') }}
                </td>
              </tr>
              <tr v-else v-for="plan in plans" :key="plan.subscriptionPlanId"
                class="hover:bg-slate-50/80 transition-colors group">
                <td class="px-6 py-4">
                  <span
                    class="text-xs font-mono font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded">{{ plan.code }}</span>
                </td>
                <td class="px-6 py-4">
                  <div>
                    <p class="font-bold text-slate-800">{{ plan.namePlan }}</p>
                    <p class="text-xs text-slate-400 truncate max-w-xs">{{ plan.description || t('dashboardPermissions.noDescription') }}</p>
                  </div>
                </td>
                <td class="px-6 py-4 font-black text-slate-700">
                  {{ formatMoney(plan.price, 'VND') }}
                </td>
                <td class="px-6 py-4">
                  <span class="text-xs font-bold px-2 py-1 bg-blue-50 text-blue-600 rounded-lg">
                    {{ t('dashboardSubscriptions.durationmonthMonths', { durationMonth: plan.durationMonth }) }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <div class="text-xs text-slate-600 space-y-0.5 text-center">
                    <div>{{ t('dashboardSubscriptions.members') }} <span class="font-bold text-slate-800">{{ plan.maxPerson }}</span></div>
                    <div>{{ t('dashboardSubscriptions.storage') }} <span class="font-bold text-slate-800">{{ plan.maxStorageMb }}MB</span></div>
                    <div>{{ t('dashboardSubscriptions.maxAdmins') }} <span class="font-bold text-slate-800">{{ plan.maxAdmin }}</span></div>
                  </div>
                </td>
                <td class="px-6 py-4 text-xs font-bold text-slate-600">
                  {{ formatDate(plan.createdAt) }}
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center gap-2">
                      <AppSwitch
                          :model-value="plan.isActive === ACTIVE"
                          :label="t('dashboardSubscriptions.turnPlanNameplanOnOr', { namePlan: plan.namePlan })"
                          @update:model-value="toggleStatus(plan)"
                      />
                      <span class="text-xs font-semibold" :class="plan.isActive === ACTIVE ? 'text-success' : 'text-ink-muted'">
                          {{ plan.isActive === ACTIVE ? t('dashboardSubscriptions.running') : t('dashboardSubscriptions.paused') }}
                      </span>
                  </div>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex items-center justify-end gap-2">
                    <AppIconButton :icon="Pencil" :label="t('dashboardSubscriptions.editPlan')" variant="brand" size="sm" @click="handleEdit(plan)" />
                    <AppIconButton :icon="Trash2" :label="t('dashboardSubscriptions.deletePlan')" variant="danger" size="sm" @click="handleDelete(plan)" />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="px-6 py-4 bg-slate-50/50 border-t border-slate-200 flex items-center justify-between">
          <p class="text-xs font-bold text-slate-400">
            {{ t('dashboardSubscriptions.showingValueToValue2Of', { value: totalElements === 0 ? 0 : pagination.page * pagination.size + 1, value2: Math.min((pagination.page + 1) * pagination.size, totalElements), totalElements }) }}
          </p>
          <AppPagination :page="currentPage" :total-pages="pagination.totalPages" :has-next="hasNextPage"
            :has-prev="hasPrevPage" @next="nextPage" @prev="prevPage" class="!mt-0" />
        </div>
      </div>

      <!-- Modals -->
      <CreateSubscriptionPlanModal :show="isCreateModalOpen" :is-loading="createMutation.isPending.value"
        @create="handleCreatePlan" @close="isCreateModalOpen = false" />

      <UpdateSubscriptionPlanModal :show="isUpdateModalOpen" :plan="selectedPlan"
        :is-loading="updateMutation.isPending.value" @update="handleUpdatePlan" @close="isUpdateModalOpen = false" />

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
  </div>
</template>

<style scoped>
.animate-slide-in {
  animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
  }

  to {
    transform: translateX(0);
  }
}

/* Chrome-like minimalist scrollbar */
::-webkit-scrollbar {
  width: 5px;
  height: 5px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: #e2e8f0;
  border-radius: 10px;
}

::-webkit-scrollbar-thumb:hover {
  background: #cbd5e1;
}

</style>
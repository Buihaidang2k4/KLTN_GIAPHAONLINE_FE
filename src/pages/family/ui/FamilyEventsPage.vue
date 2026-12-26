<script setup lang="ts">
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppSegmented from '@/shared/ui/AppSegmented.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import { ref, computed, watch } from 'vue'
import { Calendar as CalendarIcon, Search, Bell, CalendarDays, Plus } from 'lucide-vue-next'
import { refDebounced } from '@vueuse/core'
import type { FamilyEventReq, FamilyEventRes, UpdateFamilyEventReq } from '@/shared/types/family/family-event.types'
import { useCreateFamilyEventMutation, useDeleteFamilyEventMutation, useFamilyEventsByFamilyQuery, useUpdateFamilyEventMutation } from '@/entities/event/api/useFamilyEvent'
import AppPagination from '@/shared/ui/AppPagination.vue'
import { useFamilyStore } from '@/entities/family/model/useFamilyStore'
import AddOrUpdateEventForm from '@/features/family-event-manage/ui/AddOrUpdateEventForm.vue'
import EventCard from '@/features/family-event-manage/ui/EventCard.vue'
import { EVENT_PRESETS, type EventPreset } from '@/features/family-event-manage/model/event-presets'
import { usePagination } from '@/shared/composables/common/usePagination'
import { useFamilyPermissions } from '@/entities/family/model/useFamilyPermissions'
import { useConfirmDialog } from '@/shared/composables/useConfirmDialog'
import ConfirmForm from '@/shared/ui/ConfirmForm.vue'
import { t } from '@/shared/i18n'

const activeTab = ref<'ALL' | 'UPCOMING'>('ALL')
const familyStore = useFamilyStore()
const familyId = computed(() => familyStore.currentFamilyId)

// ===== SEARCH + PAGINATION =====
const {
  pagination,
  currentPage,
  hasNextPage,
  hasPrevPage,
  nextPage,
  prevPage,
  setTotalPages
} = usePagination(10, 0)

const keyword = ref('')
const debounceKeyword = refDebounced(keyword, 400)

const option = ref<'ALL' | 'UPCOMING'>('ALL')

const params = computed(() => ({
  page: pagination.page,
  size: pagination.size,
  keyword: debounceKeyword.value,
  // Gần nhất lên đầu; sự kiện đã qua (chưa có ngày kế tiếp) nằm cuối
  sort: 'nextOccurrenceDate,asc',
  option: option.value
}))

const { data: familyEventsData, isLoading: isLoadingEvents } =
  useFamilyEventsByFamilyQuery(familyId, params)

const events = computed<FamilyEventRes[]>(() => {
  return familyEventsData.value?.data?.items ?? []
})

watch(
  () => familyEventsData.value?.data?.totalPages,
  (total) => setTotalPages(total || 0),
  { immediate: true }
)

/** Gom theo tháng dương của lần diễn ra kế tiếp. */
const eventGroups = computed(() => {
  const groups: { key: string; label: string; events: FamilyEventRes[] }[] = []
  for (const event of events.value) {
    const [year, month] = event.nextOccurrenceDate?.split('-') ?? []
    const key = month ? `${year}-${month}` : 'passed'
    let group = groups.find((item) => item.key === key)
    if (!group) {
      const label = month
        ? t('familyEvents.monthGroup', { month: Number(month), year })
        : t('familyEvents.passed')
      group = { key, label, events: [] }
      groups.push(group)
    }
    group.events.push(event)
  }
  return groups
})

watch(activeTab, (v) => {
  option.value = v
  pagination.page = 0
})

watch(debounceKeyword, () => {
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

// curd
const { mutate: createEventMutation, isPending: isCreating } = useCreateFamilyEventMutation();
const { mutate: updateEventMutation, isPending: isUpdating } = useUpdateFamilyEventMutation();
const { mutate: deleteEventMutation } = useDeleteFamilyEventMutation();
const { canManageEvent, withPermission } = useFamilyPermissions(familyId);

const mode = {
  create: 'create',
  update: 'update',
} as const

const currentMode = ref<typeof mode[keyof typeof mode]>(mode.create);
const isShowAddOrUpdateEventForm = ref(false);
const selectedEvent = ref<FamilyEventRes | null>(null)
const selectedPreset = ref<EventPreset | null>(null)

const closeEventForm = () => {
  isShowAddOrUpdateEventForm.value = false
  selectedEvent.value = null
  selectedPreset.value = null
}

/** source: sự kiện cần nhân bản. */
const openCreateForm = withPermission(canManageEvent, (preset: EventPreset | null = null, source: FamilyEventRes | null = null) => {
  currentMode.value = mode.create
  selectedEvent.value = source
  selectedPreset.value = preset
  isShowAddOrUpdateEventForm.value = true
})

const openUpdateForm = withPermission(canManageEvent, (event: FamilyEventRes) => {
  currentMode.value = mode.update
  selectedPreset.value = null
  selectedEvent.value = event
  isShowAddOrUpdateEventForm.value = true
})

const handleCreateEvent = (payload: FamilyEventReq) => {
  if (!familyId.value) return
  createEventMutation({ familyId: familyId.value, data: payload }, { onSuccess: () => closeEventForm() })
}

const handleUpdateEvent = (payload: UpdateFamilyEventReq) => {
  if (!familyId.value || !selectedEvent.value?.familyEventId) return
  updateEventMutation({ familyId: familyId.value, eventId: selectedEvent.value.familyEventId, data: payload }, { onSuccess: () => closeEventForm() })
}

const handleDeleteEvent = withPermission(canManageEvent, async (eventId: number) => {
  if (!familyId.value) return
  const ok = await askConfirm({
    title: t('common.confirmDeletion'),
    description: t('familyEvents.areYouSureYouWant'),
    confirmText: t('common.delete'),
    variant: 'danger',
  })
  if (!ok) return
  deleteEventMutation({ familyId: familyId.value, eventId })
})

const EVENT_TABS = [
  { value: 'ALL' as const, label: t('common.all'), icon: CalendarDays },
  { value: 'UPCOMING' as const, label: t('familyEvents.next30Days'), icon: Bell },
]
</script>



<template>
  <div class="min-h-screen bg-surface p-4 sm:p-8">
    <PageHeader
        :title="t('familyEvents.eventManagement')"
        :description="t('familyEvents.listOfImportantFamilyActivities')"
        :icon="CalendarIcon"
        class="mb-6"
    />

    <div class="mx-auto max-w-5xl space-y-5">
      <div class="flex flex-col items-stretch justify-between gap-3 lg:flex-row lg:items-center">
        <AppSegmented v-model="activeTab" :label="t('familyEvents.eventScope')" :options="EVENT_TABS" />

        <div class="flex items-center gap-3">
          <div class="relative flex-1 lg:w-72">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" :size="18" />
            <input v-model="keyword" type="search" :placeholder="t('familyEvents.searchEventsByName')"
              class="app-control w-full pl-10" />
          </div>
          <AppButton v-if="canManageEvent" :icon="Plus" @click="openCreateForm()">
            {{ t('familyEvents.createEvent') }}
          </AppButton>
        </div>
      </div>

      <section v-if="canManageEvent" class="rounded-2xl border border-line bg-white p-4">
        <h2 class="mb-3 text-sm font-bold text-ink">{{ t('familyEvents.quickAdd') }}</h2>
        <div class="flex flex-wrap gap-2">
          <button v-for="item in EVENT_PRESETS" :key="item.key" type="button"
            class="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border border-line px-3.5 text-sm font-semibold text-ink-muted transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand"
            @click="openCreateForm(item)">
            <component :is="item.icon" class="size-4" aria-hidden="true" />
            {{ item.label() }}
          </button>
        </div>
      </section>

      <div v-if="isLoadingEvents" class="flex flex-col items-center justify-center py-20">
        <span class="h-8 w-8 animate-spin rounded-full border-3 border-brand border-t-transparent"></span>
        <p class="mt-3 text-sm text-slate-500">{{ t('common.loadingData') }}</p>
      </div>

      <div v-else-if="events.length === 0"
        class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white px-4 py-16 text-center">
        <CalendarIcon :size="32" class="mb-3 text-slate-300" />
        <h3 class="text-lg font-bold text-slate-800">{{ t('common.noData') }}</h3>
        <p class="mt-1 text-sm text-slate-400">
          {{ keyword || activeTab === 'UPCOMING' ? t('familyEvents.noEventsMatchYourSearch') : t('familyEvents.emptyHint') }}
        </p>
      </div>

      <section v-for="group in eventGroups" v-else :key="group.key" class="space-y-3">
        <h2 class="text-sm font-bold uppercase tracking-wider text-ink-muted">{{ group.label }}</h2>
        <EventCard v-for="event in group.events" :key="event.familyEventId" :event="event" :can-manage="canManageEvent"
          @edit="openUpdateForm(event)"
          @duplicate="openCreateForm(null, event)"
          @delete="handleDeleteEvent(event.familyEventId)" />
      </section>

      <AppPagination v-if="pagination.totalPages > 1" :page="currentPage" :total-pages="pagination.totalPages"
        :has-next="hasNextPage" :has-prev="hasPrevPage" @next="nextPage" @prev="prevPage" />
    </div>

    <AddOrUpdateEventForm :show="isShowAddOrUpdateEventForm" :mode="currentMode" :event="selectedEvent"
      :preset="selectedPreset" :is-loading="isCreating || isUpdating"
      @close="closeEventForm"
      @submit="currentMode === mode.create ? handleCreateEvent($event) : handleUpdateEvent($event)" />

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

<script setup lang="ts">
import AppEmpty from '@/shared/ui/AppEmpty.vue'
import { ceremonyTypeLabel, OTHER_CEREMONY_TYPE } from '@/entities/ceremony/model/ceremony-types'
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import { ref, computed, watch } from 'vue';
import { Plus, ListOrdered, ArrowLeft, Info, Search, ChevronRight, Scroll } from 'lucide-vue-next'
import type { CeremonyReq, CeremonyTimelineReq, CeremonyTimelineRes, CeremonyUpdateReq } from '@/shared/types/family/ceremony.types';

// Import components
import TimelineStepModal from '@/widgets/family-customs/ui/TimelineStepModal.vue';
import CeremonyCard from '@/widgets/family-customs/ui/CeremonyCard.vue';
import TimelineStep from '@/widgets/family-customs/ui/TimelineStep.vue';
import AppPagination from '@/shared/ui/AppPagination.vue';
import { usePagination } from '@/shared/composables/common/usePagination';
import { refDebounced } from '@vueuse/core';
import { useFamilyStore } from '@/entities/family/model/useFamilyStore';
import { useCreateCeremonyMutation, useDeleteCeremonyMutation, useFamilyCeremonysQuery, useUpdateCeremonyMutation } from '@/entities/ceremony/api/useCeremony';
import { notify } from '@/shared/utils/notify';
import CreateOrUpdateCeremonyForm from '@/features/ceremony-manage/ui/CreateOrUpdateCeremonyForm.vue';
import { useCreateCeremonyTimelineMutation, useDeleteCeremonyTimelineMutation, useUpdateCeremonyTimelineMutation } from '@/entities/ceremony/api/useCeremonyTimeline';
import TimelinePreparationModal from '@/widgets/family-customs/ui/TimelinePreparationModal.vue';
import { useFamilyPermissions } from '@/entities/family/model/useFamilyPermissions';
import { useConfirmDialog } from '@/shared/composables/useConfirmDialog';
import ConfirmForm from '@/shared/ui/ConfirmForm.vue';
import { t } from '@/shared/i18n'

// --- STATE ---
const selectedCeremonyId = ref<number | null>(null);
const showStepModal = ref(false);
const editingStep = ref<CeremonyTimelineRes | null>(null);
const showPreparationModal = ref(false)
const selectedPreparationTimeline = ref<CeremonyTimelineRes | null>(null)

const goBack = () => selectedCeremonyId.value = null;

const openModal = (step: CeremonyTimelineRes | null = null) => {
    editingStep.value = step;
    showStepModal.value = true;
};

const closeStepModal = () => {
    showStepModal.value = false
    editingStep.value = null
}

// start
const familyStore = useFamilyStore();
const familyId = computed(() => familyStore.currentFamilyId);

//  pagination
const {
    currentPage,
    hasNextPage,
    hasPrevPage,
    nextPage,
    prevPage,
    setTotalPages,
    pagination
} = usePagination(6, 0);

const keyword = ref('');
const debounceKeyword = computed(() => refDebounced(keyword, 400))

const params = computed(() => ({
    page: pagination.page,
    size: pagination.size,
}))

const { data: ceremonyData } = useFamilyCeremonysQuery(
    familyId,
    params,
    debounceKeyword.value
)

watch(
    () => ceremonyData.value?.data?.totalPages,
    (total: any) => setTotalPages(total || 0),
    { immediate: true }
)

const safeCeremonies = computed(() => ceremonyData.value ? ceremonyData.value.data?.items : [])
const selectedCeremony = computed(() =>
    safeCeremonies.value?.find(ceremony => ceremony.ceremonyId === selectedCeremonyId.value) ?? null
)

const ceremonyTypeConfigMap: Record<string, { bg: string; text: string; border: string; dot: string; soft: string; hover: string; ring: string }> = {
    'Hỷ sự': { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-100', dot: 'bg-rose-600', soft: 'bg-rose-100/60', hover: 'hover:border-rose-200 hover:bg-rose-50/40', ring: 'ring-rose-100' },
    'Tang lễ': { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200', dot: 'bg-slate-500', soft: 'bg-slate-100', hover: 'hover:border-slate-300 hover:bg-slate-50', ring: 'ring-slate-100' },
    'Lễ Tết': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500', soft: 'bg-amber-100/70', hover: 'hover:border-amber-300 hover:bg-amber-50/80', ring: 'ring-amber-100' },
    'Cúng giỗ': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', dot: 'bg-purple-500', soft: 'bg-purple-100/60', hover: 'hover:border-purple-300 hover:bg-purple-50/70', ring: 'ring-purple-100' },
    'Sinh nhật': { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200', dot: 'bg-pink-500', soft: 'bg-pink-100/60', hover: 'hover:border-pink-300 hover:bg-pink-50/70', ring: 'ring-pink-100' },
    'Mừng thọ': { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', dot: 'bg-orange-500', soft: 'bg-orange-100/60', hover: 'hover:border-orange-300 hover:bg-orange-50/70', ring: 'ring-orange-100' },
    'Khánh thành': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500', soft: 'bg-emerald-100/60', hover: 'hover:border-emerald-300 hover:bg-emerald-50/70', ring: 'ring-emerald-100' },
    'Tân gia': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500', soft: 'bg-blue-100/60', hover: 'hover:border-blue-300 hover:bg-blue-50/70', ring: 'ring-blue-100' },
    'Tâm linh': { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200', dot: 'bg-violet-500', soft: 'bg-violet-100/60', hover: 'hover:border-violet-300 hover:bg-violet-50/70', ring: 'ring-violet-100' },
    'Gia đình': { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', dot: 'bg-teal-500', soft: 'bg-teal-100/60', hover: 'hover:border-teal-300 hover:bg-teal-50/70', ring: 'ring-teal-100' },
    'Truyền thống': { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200', dot: 'bg-yellow-500', soft: 'bg-yellow-100/60', hover: 'hover:border-yellow-300 hover:bg-yellow-50/70', ring: 'ring-yellow-100' },
    'Khác': { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200', dot: 'bg-slate-500', soft: 'bg-slate-100', hover: 'hover:border-slate-300 hover:bg-slate-50', ring: 'ring-slate-100' }
}

const selectedCeremonyTheme = computed(() => {
    const type = selectedCeremony.value?.ceremonyType || OTHER_CEREMONY_TYPE
    return ceremonyTypeConfigMap[type] ?? ceremonyTypeConfigMap[OTHER_CEREMONY_TYPE]!
})
//hook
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

const { mutate: createCeremonyMutation } = useCreateCeremonyMutation();
const { mutate: updateCeremonyMutation } = useUpdateCeremonyMutation();
const { mutate: deleteCeremonyMutation } = useDeleteCeremonyMutation();
const { canManageCeremony, withPermission } = useFamilyPermissions(familyId);

// handle action
const handleDeleteCeremony = withPermission(canManageCeremony, (ceremonyId: number) => {
    if (ceremonyId == null) return;
    deleteCeremonyMutation(ceremonyId, {
        onSuccess: () => notify.success(t('notify.info'), t('familyCustoms.customDeleted'))
    })
})

const handleCreateCeremony = (pay: CeremonyReq) => {
    createCeremonyMutation({ familyId: familyId.value, data: pay }, {
        onSuccess: () => notify.success(t('notify.info'), t('familyCustoms.customCreated'))
    })
}

const handleUpdateFromForm = (payload: CeremonyUpdateReq) => {
    if (!editingCeremonyId.value) return
    updateCeremonyMutation({ ceremonyId: editingCeremonyId.value, data: payload }, {
        onSuccess: () => {
            isShowForm.value = false
            notify.success(t('notify.info'), t('familyCustoms.customUpdated'))
        }
    })
}

// state
const isShowForm = ref(false);
const mode = ref<'create' | 'update'>('create')
const editingCeremonyId = ref<number | null>(null)

const editingCeremony = computed(() =>
    safeCeremonies.value?.find(item => item.ceremonyId === editingCeremonyId.value) ?? null
)

const openCreateForm = withPermission(canManageCeremony, () => {
    mode.value = 'create'
    editingCeremonyId.value = null
    isShowForm.value = true
})

const handleSelectCeremony = (id: number) => {
    selectedCeremonyId.value = id
}

const handleEditCeremony = withPermission(canManageCeremony, (id: number) => {
    isShowForm.value = true
    mode.value = 'update'
    editingCeremonyId.value = id
})

const closeFormCeremony = () => {
    isShowForm.value = false;
    editingCeremonyId.value = null
}

// ceremony timeline
const { mutate: createTimelineMutation } = useCreateCeremonyTimelineMutation();
const { mutate: updateTimelineMutation } = useUpdateCeremonyTimelineMutation();
const { mutate: deleteTimelineMutation } = useDeleteCeremonyTimelineMutation();


// handle timeline 
const modeTimeline = ref<'create' | 'update'>('create');



const selectedTimelines = computed(() => {
    const timelines = safeCeremonies.value?.find(
        ceremony => ceremony.ceremonyId === selectedCeremonyId.value
    )?.timelines ?? []

    const sortedTimelines = timelines
        .filter(timeline => timeline.stepOrder != null)
        .sort((a, b) => a.stepOrder - b.stepOrder)

    return sortedTimelines;
})

const openCreateTimelineModal = withPermission(canManageCeremony, () => {
    modeTimeline.value = 'create'
    openModal(null)
})

const handleTimelineSave = (data: CeremonyTimelineReq) => {
    if (modeTimeline.value === 'update') handleUpdateTimelineStep(data)
    else handleCreateTimelineStep(data)
}

const handleEditTimelineStep = (step: CeremonyTimelineRes) => {
    modeTimeline.value = 'update'
    openModal(step)
}

const handleCreateTimelineStep = (data: CeremonyTimelineReq) => {
    if (!selectedCeremonyId.value) return
    createTimelineMutation({ ceremonyId: selectedCeremonyId.value, data }, {
        onSuccess: () => {
            closeStepModal()
            notify.success(t('notify.info'), t('familyCustoms.stepCreated'))
        },
        onError: (error) => {
            console.error('create timeline error', error)
            notify.error(t('notify.info'), t('familyCustoms.failedToCreateStep'))
        }
    })
}

const handleUpdateTimelineStep = withPermission(canManageCeremony, (data: CeremonyTimelineReq) => {
    if (!editingStep.value?.timelineId) return
    updateTimelineMutation({ timelineId: editingStep.value.timelineId, data }, {
        onSuccess: () => {
            closeStepModal()
            notify.success(t('notify.info'), t('familyCustoms.stepUpdated'))
        }
    })
})

const handleDeleteTimelineStep = withPermission(canManageCeremony, async (timelineId: number) => {
    if (!timelineId) return
    const ok = await askConfirm({
        title: t('common.confirmDeletion'),
        description: t('familyCustoms.areYouSureYouWant'),
        confirmText: t('common.delete'),
        variant: 'danger',
    })
    if (!ok) return
    deleteTimelineMutation(timelineId, {
        onSuccess: () => notify.success(t('notify.info'), t('familyCustoms.stepDeleted'))
    })
})

const handleManagePreparations = (step: CeremonyTimelineRes) => {
    selectedPreparationTimeline.value = step
    showPreparationModal.value = true
}

const closePreparationModal = () => {
    showPreparationModal.value = false
    selectedPreparationTimeline.value = null
}

const scrollToTimelineStep = (timelineId: number) => {
    const target = document.getElementById(`timeline-step-${timelineId}`)

    if (!target) return

    target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    })
}
</script>

<template>
    <div class="min-h-screen bg-surface text-slate-900 selection:bg-slate-100 selection:text-slate-900">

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

        <TimelineStepModal :show="showStepModal" :mode="modeTimeline" :editing-step="editingStep"
            @close="closeStepModal" @save="handleTimelineSave" />
        <TimelinePreparationModal :show="showPreparationModal" :timeline="selectedPreparationTimeline"
            @close="closePreparationModal" />

        <header class="border-b mb-4 border-slate-200 bg-white/80 backdrop-blur md:mb-10 md:sticky md:top-0 md:z-10">

            <div class="max-w-6xl mx-auto px-4 py-4 md:py-6 flex flex-wrap items-center justify-between gap-4 md:gap-6">

                <!-- LEFT -->
                <PageHeader
                    :title="t('family.nav.customs')"
                    :icon="Scroll"
                    v-if="!selectedCeremonyId"
                />

                <!-- DETAIL HEADER -->
                <div v-else class="flex min-w-0 flex-1 flex-wrap items-center gap-3 md:gap-4">

                    <AppButton :icon="ArrowLeft" variant="secondary" @click="goBack">
                        {{ t('common.back') }}
                    </AppButton>

                    <div class="flex flex-col">
                        <h1 class="text-xl font-semibold text-slate-900">
                            {{ selectedCeremony?.ceremonyName }}
                        </h1>

                        <p class="text-sm text-slate-500">
                            {{ selectedCeremony?.description }}
                        </p>
                    </div>

                </div>


                <!-- RIGHT -->
                <div v-if="!selectedCeremonyId" class="flex w-full flex-wrap items-center gap-3 md:w-auto">

                    <!-- SEARCH -->
                    <div class="relative w-64">

                        <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />

                        <input v-model="keyword" :placeholder="t('familyCustoms.searchCeremonies')" class="app-control w-full pl-9" />

                    </div>

                    <!-- CREATE BUTTON -->
                    <AppButton :icon="Plus" @click="openCreateForm">
                        {{ t('familyCustoms.addCeremony') }}
                    </AppButton>

                </div>

            </div>

        </header>

        <main class="max-w-full mx-auto px-4 pb-12">
            <div class="max-w-6xl mx-auto">
                <Transition mode="out-in" enter-active-class="transform transition duration-600 ease-out"
                    enter-from-class="opacity-0 translate-y-12" enter-to-class="opacity-100 translate-y-0"
                    leave-active-class="transform transition duration-400 ease-in"
                    leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 -translate-y-12">
                    <!-- LIST VIEW CEREMONY -->
                    <div v-if="!selectedCeremonyId" class="flex flex-col">
                        <AppEmpty v-if="!safeCeremonies?.length" :title="t('familyCustoms.noCeremoniesYet')"
                            :description="t('familyCustoms.addTheFirstCeremonySo')" />

                        <div v-else class="grid grid-cols-1 content-start gap-4 md:grid-cols-2 lg:grid-cols-3">
                            <CeremonyCard v-for="ceremony in safeCeremonies" :key="ceremony.ceremonyId"
                                :ceremony="ceremony" @select="handleSelectCeremony" @delete="handleDeleteCeremony"
                                @listener="handleEditCeremony" />
                        </div>

                        <div class="flex justify-center mt-6">
                            <AppPagination :page="currentPage" :total-pages="pagination.totalPages"
                                :has-next="hasNextPage" :has-prev="hasPrevPage" @next="nextPage" @prev="prevPage" />
                        </div>

                        <CreateOrUpdateCeremonyForm :show="isShowForm" :mode="mode" :ceremony="editingCeremony"
                            @close="closeFormCeremony" @create="handleCreateCeremony" @update="handleUpdateFromForm" />
                    </div>

                    <!-- DETAIL VIEW -->
                    <div v-else class="w-full">
                        <div class="space-y-8">

                            <!-- HEADER CARD -->
                            <div
                                class="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                                <div class="absolute left-0 top-0 h-full w-1.5" :class="selectedCeremonyTheme.dot">
                                </div>

                                <div
                                    class="pointer-events-none absolute inset-0 opacity-[0.04] bg-[radial-gradient(circle_at_18%_20%,#000,transparent_58%)]">
                                </div>

                                <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 pl-8">

                                    <!-- LEFT -->
                                    <div class="flex items-start gap-4">

                                        <div class="w-12 h-12 flex items-center justify-center rounded-xl border shadow-sm"
                                            :class="[selectedCeremonyTheme.bg, selectedCeremonyTheme.border]">
                                            <ListOrdered class="w-6 h-6" :class="selectedCeremonyTheme.text" />
                                        </div>

                                        <div>
                                            <div class="mb-2 flex flex-wrap items-center gap-2">
                                                <span
                                                    class="inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] font-bold"
                                                    :class="[selectedCeremonyTheme.bg, selectedCeremonyTheme.text, selectedCeremonyTheme.border]">
                                                    <span class="h-1.5 w-1.5 rounded-full"
                                                        :class="selectedCeremonyTheme.dot"></span>
                                                    {{ ceremonyTypeLabel(selectedCeremony?.ceremonyType) }}
                                                </span>
                                            </div>

                                            <h3 class="text-xl font-semibold text-slate-900">
                                                {{ t('familyCustoms.procedure') }}
                                            </h3>

                                            <p class="text-sm text-slate-500 mt-1">
                                                {{ t('familyCustoms.total') }}
                                                <span class="font-semibold text-slate-900">
                                                    {{ selectedTimelines.length || 0 }}
                                                </span>
                                                {{ t('familyCustoms.ceremonySteps') }}
                                            </p>
                                        </div>

                                    </div>

                                    <!-- ACTION -->
                                    <AppButton :icon="Plus" variant="secondary" size="sm" @click="openCreateTimelineModal">
                                        {{ t('familyCustoms.addStep') }}
                                    </AppButton>

                                </div>


                                <!-- TIMELINE MAP -->
                                <div v-if="selectedTimelines.length"
                                    class="border-t border-slate-200 bg-white px-6 py-6">

                                    <div class="mb-5 flex items-center gap-2">
                                        <span class="h-2 w-2 rounded-full" :class="selectedCeremonyTheme.dot"></span>
                                        <p class="text-xs font-bold uppercase tracking-wider"
                                            :class="selectedCeremonyTheme.text">
                                            Timeline
                                        </p>
                                    </div>

                                    <div class="relative pl-8">

                                        <!-- line -->
                                        <div class="absolute left-[13px] top-1 bottom-1 w-[2px] bg-slate-200"></div>

                                        <div class="space-y-3">

                                            <div v-for="step in selectedTimelines" :key="step.timelineId"
                                                class="group relative flex items-center gap-4">

                                                <!-- dot -->
                                                <button @click="scrollToTimelineStep(step.timelineId)"
                                                    class="absolute -left-8 w-6 h-6 flex items-center justify-center rounded-full border-2 border-white text-xs font-semibold text-white shadow-sm transition group-hover:scale-110"
                                                    :class="selectedCeremonyTheme.dot">

                                                    {{ step.stepOrder }}

                                                </button>


                                                <!-- step card -->
                                                <button @click="scrollToTimelineStep(step.timelineId)"
                                                    class="flex-1 flex items-center justify-between rounded-xl border bg-slate-50/60 px-4 py-3 text-left shadow-sm shadow-slate-100 transition hover:bg-white hover:shadow-md"
                                                    :class="[selectedCeremonyTheme.border, selectedCeremonyTheme.hover]">

                                                    <div class="min-w-0">

                                                        <p class="text-sm font-semibold text-slate-800 truncate">
                                                            {{ step.stepName }}
                                                        </p>

                                                        <p class="text-xs text-slate-500 truncate mt-0.5">
                                                            {{ step.stepDescription }}
                                                        </p>

                                                    </div>

                                                    <ChevronRight class="w-4 h-4 text-slate-400" />

                                                </button>

                                            </div>

                                        </div>

                                    </div>

                                </div>

                            </div>


                            <!-- EMPTY STATE -->
                            <div v-if="selectedTimelines.length === 0"
                                class="rounded-2xl border border-dashed bg-white py-20 flex flex-col items-center text-center"
                                :class="selectedCeremonyTheme.border">

                                <div class="w-20 h-20 rounded-full flex items-center justify-center shadow-sm mb-6 border"
                                    :class="[selectedCeremonyTheme.bg, selectedCeremonyTheme.border]">
                                    <Info class="w-10 h-10" :class="selectedCeremonyTheme.text" />
                                </div>

                                <h4 class="text-lg font-semibold text-slate-700 mb-2">
                                    {{ t('familyCustoms.noCeremonyStepsYet') }}
                                </h4>

                                <p class="text-sm text-slate-500 max-w-md mb-6">
                                    {{ t('familyCustoms.startCreatingTheStepsFor') }}
                                    <span class="font-semibold text-slate-900">
                                        {{ selectedCeremony?.ceremonyName }}
                                    </span>
                                </p>

                                <AppButton :icon="Plus" size="sm" @click="openCreateTimelineModal">
                                    {{ t('familyCustoms.addTheFirstStep') }}
                                </AppButton>

                            </div>
                            <!-- STEPS -->
                            <div v-else class="space-y-6">

                                <div v-for="(step, index) in selectedTimelines" :key="step.timelineId"
                                    :id="`timeline-step-${step.timelineId}`">

                                    <TimelineStep :step="step" :is-last="index === selectedTimelines.length - 1"
                                        @edit="handleEditTimelineStep" @delete="handleDeleteTimelineStep"
                                        @manage-preparations="handleManagePreparations" />

                                </div>

                            </div>

                        </div>
                    </div>
                </Transition>
            </div>
        </main>
    </div>
</template>

<style>
.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #3a3a2820;
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #3a3a2840;
}
</style>

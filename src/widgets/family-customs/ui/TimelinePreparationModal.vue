<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { computed, watch } from 'vue'
import { X, Save, Pencil, Trash2, Scroll, Gift, BookmarkCheck, AlertCircle } from 'lucide-vue-next'
import { notify } from '@/shared/utils/notify'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as zod from 'zod'
import type {
    CeremonyTimelinePreparationReq,
    CeremonyTimelinePreparationRes,
    CeremonyTimelineRes
} from '@/shared/types/family/ceremony.types'
import {
    useCeremonyTimelinePreparationsQuery,
    useCreateCeremonyTimelinePreparationMutation,
    useUpdateCeremonyTimelinePreparationMutation,
    useDeleteCeremonyTimelinePreparationMutation
} from '@/entities/ceremony/api/useCeremonyTimelinePreparation'
import { useFamilyStore } from '@/entities/family/model/useFamilyStore'
import { useFamilyPermissions } from '@/entities/family/model/useFamilyPermissions'
import { useConfirmDialog } from '@/shared/composables/useConfirmDialog'
import ConfirmForm from '@/shared/ui/ConfirmForm.vue'
import { t } from '@/shared/i18n'

const props = defineProps<{
    show: boolean
    timeline: CeremonyTimelineRes | null
}>()

const emit = defineEmits<{
    close: []
}>()

const timelineId = computed(() => props.timeline?.timelineId ?? null)
const familyStore = useFamilyStore()
const familyId = computed(() => familyStore.currentFamilyId)

const { data: preparationsData } = useCeremonyTimelinePreparationsQuery(timelineId)
const { mutate: createPreparationMutation } = useCreateCeremonyTimelinePreparationMutation()
const { mutate: updatePreparationMutation } = useUpdateCeremonyTimelinePreparationMutation()
const { mutate: deletePreparationMutation } = useDeleteCeremonyTimelinePreparationMutation()
const { canManageCeremony } = useFamilyPermissions(familyId)

const preparations = computed(() => preparationsData.value?.data?.items ?? [])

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

// 1. Định nghĩa Validation Schema bằng Zod
const validationSchema = toTypedSchema(
    zod.object({
        preparationId: zod.number().nullable().optional(),
        itemName: zod.string().trim().min(1, t('timelinePreparation.pleaseEnterTheOfferingName')),
        itemType: zod.string().trim().min(1, t('timelinePreparation.pleaseSelectOrEnterThe')),
        quantity: zod.number({ invalid_type_error: t('timelinePreparation.quantityMustBeANumber') }).min(1, t('timelinePreparation.quantityMustBeAtLeast')),
        unit: zod.string().trim().min(1, t('timelinePreparation.pleaseEnterTheUnit')),
        note: zod.string().trim().optional().default(''),
        required: zod.boolean().default(true)
    })
)

// 2. Cấu hình Form với Vee-Validate
const { values, errors, defineField, handleSubmit: validateAndSubmit, resetForm, setValues } = useForm({
    validationSchema,
    initialValues: {
        preparationId: null,
        itemName: '',
        itemType: '',
        quantity: 1,
        unit: '',
        note: '',
        required: true
    }
})

// Sử dụng defineField để v-model đồng bộ mượt mà với Vee-Validate
const [itemName] = defineField('itemName')
const [itemType] = defineField('itemType')
const [quantity] = defineField('quantity')
const [unit] = defineField('unit')
const [note] = defineField('note')
const [required] = defineField('required')

const isEditing = computed(() => values.preparationId !== null)

// Hàm reset form về trạng thái ban đầu
const handleReset = () => {
    resetForm({
        values: {
            preparationId: null,
            itemName: '',
            itemType: '',
            quantity: 1,
            unit: '',
            note: '',
            required: true
        }
    })
}

watch(
    () => props.show,
    (show) => {
        if (show) handleReset()
    }
)

watch(
    () => props.timeline,
    () => {
        handleReset()
    }
)

// 3. Xử lý Submit Form sau khi qua bộ lọc Validation
const onSubmit = validateAndSubmit((formValues) => {
    if (!canManageCeremony.value) {
        notify.error(t('notify.info'), t('errors.http.forbidden'))
        return
    }

    if (!timelineId.value) {
        notify.error(t('notify.info'), t('timelinePreparation.theStepWhoseOfferingsYou'))
        return
    }

    const payload: CeremonyTimelinePreparationReq = {
        itemName: formValues.itemName,
        itemType: formValues.itemType,
        quantity: Number(formValues.quantity),
        unit: formValues.unit,
        note: formValues.note || '',
        required: formValues.required
    }

    if (isEditing.value && formValues.preparationId) {
        updatePreparationMutation(
            { preparationId: formValues.preparationId, data: payload },
            {
                onSuccess: () => {
                    notify.success(t('notify.info'), t('timelinePreparation.offeringUpdated'))
                    handleReset()
                },
                onError: (error: any) => {
                    console.error('update preparation error', error?.response?.data ?? error)
                    notify.error(t('notify.info'), t('timelinePreparation.failedToUpdateOffering'))
                }
            }
        )
        return
    }

    createPreparationMutation(
        { timelineId: timelineId.value, data: payload },
        {
            onSuccess: () => {
                notify.success(t('notify.info'), t('timelinePreparation.offeringAdded'))
                handleReset()
            },
            onError: (error: any) => {
                console.error('create preparation error', error?.response?.data ?? error)
                notify.error(t('notify.info'), t('timelinePreparation.failedToAddOffering'))
            }
        }
    )
})

const handleEdit = (item: CeremonyTimelinePreparationRes) => {
    if (!canManageCeremony.value) {
        notify.error(t('notify.info'), t('errors.http.forbidden'))
        return
    }
    // Gán dữ liệu vào form thông qua setValues của vee-validate
    setValues({
        preparationId: item.preparationId,
        itemName: item.itemName,
        itemType: item.itemType,
        quantity: item.quantity,
        unit: item.unit,
        note: item.note ?? '',
        required: item.required
    })
}

const handleDelete = async (preparationId: number) => {
    if (!canManageCeremony.value) {
        notify.error(t('notify.info'), t('errors.http.forbidden'))
        return
    }

    const ok = await askConfirm({
        title: t('common.confirmDeletion'),
        description: t('timelinePreparation.areYouSureYouWant'),
        confirmText: t('common.delete'),
        variant: 'danger',
    })
    if (!ok) return

    deletePreparationMutation(preparationId, {
        onSuccess: () => {
            notify.success(t('notify.info'), t('timelinePreparation.offeringDeleted'))
            if (values.preparationId === preparationId) {
                handleReset()
            }
        },
        onError: (error: any) => {
            console.error('delete preparation error', error?.response?.data ?? error)
            notify.error(t('notify.info'), t('timelinePreparation.failedToDeleteOffering'))
        }
    })
}

const handleClose = () => {
    handleReset()
    emit('close')
}
</script>

<template>
    <AppModal
        :open="show"
        :title="t('timelinePreparation.manageOfferings')"
        :subtitle="timeline?.stepName || t('timelinePreparation.preparationStep')"
        :icon="Gift"
        size="xl"
        flush
        @close="handleClose"
    >
        <div class="flex min-h-0 flex-1 flex-col md:flex-row">

            <div
                class="flex min-h-0 flex-col md:w-[55%] border-b md:border-b-0 md:border-r border-amber-100/50">
                <div class="shrink-0 px-6 py-4 bg-amber-50/20">
                    <div class="flex items-center gap-2">
                        <div class="w-1.5 h-4 bg-amber-500 rounded-full"></div>
                        <h4 class="text-xs font-bold text-slate-700 uppercase tracking-wider">{{ t('timelinePreparation.itemsToPrepare') }}</h4>
                    </div>
                </div>

                <div class="custom-scrollbar flex-1 overflow-y-auto p-6 bg-amber-50/10">
                    <div v-if="!preparations.length"
                        class="flex flex-col items-center justify-center h-full py-12 opacity-40">
                        <Scroll :size="48" class="text-amber-900 mb-3" />
                        <p class="text-xs font-bold text-slate-400 uppercase tracking-widest">{{ t('timelinePreparation.noOfferingsYet') }}</p>
                    </div>

                    <div v-else class="space-y-4">
                        <div v-for="item in preparations" :key="item.preparationId" :class="[
                            'relative rounded-[1.25rem] border p-5 transition-all duration-300 group',
                            values.preparationId === item.preparationId
                                ? 'border-amber-400 bg-white shadow-lg ring-4 ring-amber-500/5'
                                : 'border-amber-200/40 bg-white hover:border-amber-300 hover:shadow-md'
                        ]">
                            <div class="flex items-start justify-between gap-4">
                                <div class="min-w-0 flex-1">
                                    <div class="flex items-start gap-2 mb-2">
                                        <p
                                            class="font-black text-slate-900 text-base leading-none pt-1 truncate">
                                            {{ item.itemName }}
                                        </p>
                                        <span :class="[
                                            'shrink-0 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-tighter',
                                            item.required
                                                ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                                : 'bg-slate-100 text-slate-500 border border-slate-200'
                                        ]">
                                            {{ item.required ? t('timelinePreparation.required') : t('timelinePreparation.optional') }}
                                        </span>
                                    </div>

                                    <div class="flex flex-wrap items-center gap-y-2 gap-x-4">
                                        <div
                                            class="flex items-center gap-1.5 px-2 py-1 bg-amber-50 rounded-lg border border-amber-100">
                                            <span
                                                class="text-[10px] font-black text-amber-800">{{ item.quantity }}</span>
                                            <span
                                                class="text-[9px] font-bold text-amber-600 uppercase tracking-tighter">{{ item.unit }}</span>
                                        </div>
                                        <div
                                            class="flex items-center gap-1.5 px-2 py-1 bg-slate-50 rounded-lg border border-slate-100">
                                            <BookmarkCheck :size="10" class="text-slate-400" />
                                            <span
                                                class="text-[10px] font-bold text-slate-600 uppercase tracking-tighter">{{ item.itemType }}</span>
                                        </div>
                                    </div>

                                    <div v-if="item.note" class="mt-3 pl-3 border-l-2 border-amber-200/50">
                                        <p
                                            class="text-xs text-slate-500 font-medium leading-relaxed italic">
                                            "{{ item.note }}"
                                        </p>
                                    </div>
                                </div>

                                <div
                                    class="flex shrink-0 gap-1.5 md:opacity-0 group-hover:opacity-100 transition-all duration-300">
                                    <AppIconButton :icon="Pencil" :label="t('timelinePreparation.editOffering')" variant="brand" size="sm" @click="handleEdit(item)" />
                                    <AppIconButton
                                        :icon="Trash2"
                                        :label="t('timelinePreparation.deleteOffering')"
                                        variant="danger"
                                        size="sm"
                                        @click="handleDelete(item.preparationId)" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="flex min-h-0 flex-col md:w-[45%]">
                <div class="shrink-0 px-6 py-4 bg-slate-50/60 border-b border-amber-100/30">
                    <div class="flex items-center gap-2">
                        <div class="w-1.5 h-4 bg-slate-900 rounded-full"></div>
                        <h4 class="text-xs font-bold text-slate-700 uppercase tracking-wider">
                            {{ isEditing ? t('timelinePreparation.editOfferingDetails') : t('timelinePreparation.addNewOffering') }}
                        </h4>
                    </div>
                </div>

                <div class="custom-scrollbar flex-1 overflow-y-auto p-6">
                    <div class="space-y-5">
                        <div class="space-y-1.5">
                            <label
                                class="app-label flex items-center gap-2">
                                <BookmarkCheck :size="14" class="text-amber-600/70" />
                                {{ t('timelinePreparation.offeringName') }} <span class="text-red-400">*</span>
                            </label>
                            <input v-model="itemName" type="text"
                                class="app-control w-full"
                                :class="{ 'border-red-400 focus:border-red-400 focus:ring-red-500/5': errors.itemName }"
                                :placeholder="t('timelinePreparation.exampleBetelAndAreca')" />
                            <div v-if="errors.itemName"
                                class="flex items-center gap-1 text-[10px] text-red-500 font-bold ml-1 animate-in fade-in slide-in-from-top-1 duration-200">
                                <AlertCircle :size="12" />
                                {{ errors.itemName }}
                            </div>
                        </div>

                        <div class="grid grid-cols-2 gap-4">
                            <div class="space-y-1.5">
                                <label
                                    class="app-label block">
                                    {{ t('common.type') }} <span class="text-red-400">*</span>
                                </label>
                                <input v-model="itemType" type="text"
                                    class="app-control w-full"
                                    :class="{ 'border-red-400 focus:border-red-400 focus:ring-red-500/5': errors.itemType }"
                                    :placeholder="t('timelinePreparation.offering')" />
                                <div v-if="errors.itemType"
                                    class="flex items-center gap-1 text-[10px] text-red-500 font-bold ml-1 animate-in fade-in slide-in-from-top-1 duration-200">
                                    <AlertCircle :size="12" />
                                    {{ errors.itemType }}
                                </div>
                            </div>

                            <div class="space-y-1.5">
                                <label
                                    class="app-label block">
                                    {{ t('timelinePreparation.quantity') }} <span class="text-red-400">*</span>
                                </label>
                                <input v-model.number="quantity" type="number" min="1"
                                    class="app-control w-full"
                                    :class="{ 'border-red-400 focus:border-red-400 focus:ring-red-500/5': errors.quantity }" />
                                <div v-if="errors.quantity"
                                    class="flex items-center gap-1 text-[10px] text-red-500 font-bold ml-1 animate-in fade-in slide-in-from-top-1 duration-200">
                                    <AlertCircle :size="12" />
                                    {{ errors.quantity }}
                                </div>
                            </div>
                        </div>

                        <div class="space-y-1.5">
                            <label
                                class="app-label block">
                                {{ t('timelinePreparation.unit') }} <span class="text-red-400">*</span>
                            </label>
                            <input v-model="unit" type="text"
                                class="app-control w-full"
                                :class="{ 'border-red-400 focus:border-red-400 focus:ring-red-500/5': errors.unit }"
                                :placeholder="t('timelinePreparation.traySetPiece')" />
                            <div v-if="errors.unit"
                                class="flex items-center gap-1 text-[10px] text-red-500 font-bold ml-1 animate-in fade-in slide-in-from-top-1 duration-200">
                                <AlertCircle :size="12" />
                                {{ errors.unit }}
                            </div>
                        </div>

                        <div class="space-y-1.5">
                            <label
                                class="app-label block">
                                {{ t('timelinePreparation.notes') }}
                            </label>
                            <textarea v-model="note" rows="3"
                                class="app-control w-full resize-none"
                                :placeholder="t('timelinePreparation.addPreparationInstructions')"></textarea>
                        </div>

                        <label
                            class="flex items-center gap-3 p-3 rounded-xl border border-amber-100 bg-amber-50/30 cursor-pointer hover:bg-amber-50 transition group">
                            <div class="relative flex items-center justify-center">
                                <input v-model="required" type="checkbox"
                                    class="peer h-5 w-5 opacity-0 absolute z-10 cursor-pointer" />
                                <div
                                    class="h-5 w-5 bg-white border-2 border-amber-200 rounded-md peer-checked:bg-amber-500 peer-checked:border-amber-500 transition-all flex items-center justify-center">
                                    <X :size="14" class="text-white rotate-45" v-if="required" />
                                </div>
                            </div>
                            <span class="text-xs font-bold text-amber-800/80 uppercase tracking-wider">{{ t('timelinePreparation.mustBePrepared') }}</span>
                        </label>
                    </div>
                </div>

                <div class="shrink-0 flex gap-3 px-6 py-5 border-t border-amber-100/30 bg-white/50">
                    <AppButton :icon="X" variant="secondary" class="flex-1" v-if="isEditing" @click="handleReset">
                        {{ t('common.cancel2') }}
                    </AppButton>
                    <AppButton :icon="Save" @click="onSubmit">
                        {{ isEditing ? t('common.saveChanges') : t('timelinePreparation.addOffering') }}
                    </AppButton>
                </div>
            </div>
        </div>
    </AppModal>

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
</template>

<style scoped>

.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #3a3a2815;
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #3a3a2830;
}

.rounded-\[2\.5rem\]::before {
    content: '';
    position: absolute;
    top: 20px;
    left: 20px;
    width: 40px;
    height: 40px;
    border-top: 2px solid rgba(217, 119, 6, 0.08);
    border-left: 2px solid rgba(217, 119, 6, 0.08);
    border-radius: 12px 0 0 0;
    pointer-events: none;
}
</style>
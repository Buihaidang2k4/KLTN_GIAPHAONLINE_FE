<script setup lang="ts">
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { ceremonyTypeLabel, OTHER_CEREMONY_TYPE } from '@/entities/ceremony/model/ceremony-types'
import { Clock, ListOrdered, Pencil, Eye, Trash2 } from 'lucide-vue-next'
import type { CeremonyRes } from '@/shared/types/family/ceremony.types'
import { useConfirmDialog } from '@/shared/composables/useConfirmDialog'
import ConfirmForm from '@/shared/ui/ConfirmForm.vue'
import { t } from '@/shared/i18n'

const props = defineProps<{
    ceremony: CeremonyRes
}>()

const emit = defineEmits<{
    select: [id: number]
    listener: [id: number]
    delete: [id: number]
}>()

const typeConfigMap: Record<string, { bg: string; text: string; border: string; dot: string }> = {
    'Hỷ sự': { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', dot: 'bg-rose-500' },
    'Tang lễ': { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200', dot: 'bg-slate-500' },
    'Lễ Tết': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' },
    'Cúng giỗ': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', dot: 'bg-purple-500' },
    'Sinh nhật': { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200', dot: 'bg-pink-500' },
    'Mừng thọ': { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', dot: 'bg-orange-500' },
    'Khánh thành': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' },
    'Tân gia': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500' },
    'Tâm linh': { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200', dot: 'bg-violet-500' },
    'Gia đình': { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', dot: 'bg-teal-500' },
    'Truyền thống': { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200', dot: 'bg-yellow-500' },
    'Khác': { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200', dot: 'bg-slate-500' }
}

const getTypeConfig = (type: string): { bg: string; text: string; border: string; dot: string } => {
    return typeConfigMap[type] ?? typeConfigMap[OTHER_CEREMONY_TYPE]!
}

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

const handleDelete = async () => {
    const ok = await askConfirm({
        title: t('common.confirmDeletion'),
        description: t('ceremonyCard.areYouSureYouWant'),
        confirmText: t('common.delete'),
        variant: 'danger',
    })
    if (!ok) return
    emit('delete', props.ceremony.ceremonyId)
}
</script>


<template>
    <article
        class="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">

        <!-- Background decoration -->
        <div
            class="pointer-events-none absolute inset-0 opacity-[0.05] bg-[radial-gradient(circle_at_20%_20%,#000,transparent_60%)]">
        </div>

        <!-- Gradient header -->
        <div class="relative h-14 w-full flex items-center px-5" :class="getTypeConfig(ceremony.ceremonyType).bg">

            <!-- ceremony type -->
            <div class="flex items-center gap-2 text-xs font-semibold tracking-wide"
                :class="getTypeConfig(ceremony.ceremonyType).text">

                <span class="h-2 w-2 rounded-full" :class="getTypeConfig(ceremony.ceremonyType).dot">
                </span>

                {{ ceremonyTypeLabel(ceremony.ceremonyType) }}
            </div>

        </div>

        <!-- Body -->
        <div class="relative flex flex-1 flex-col p-6">

            <!-- Title -->
            <button type="button" class="text-left" @click="emit('select', ceremony.ceremonyId)">

                <h3
                    class="text-lg font-bold text-slate-900 leading-7 transition-colors group-hover:text-brand line-clamp-2">

                    {{ ceremony.ceremonyName }}

                </h3>

            </button>

            <!-- Description -->
            <p class="mt-2 text-sm text-slate-500 leading-relaxed line-clamp-3">
                {{ ceremony.description || t('ceremonyCard.thisCeremonyHasNoDescription') }}
            </p>

            <!-- Timeline section -->
            <div class="mt-5 flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">

                <div
                    class="flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-slate-200 shadow-sm">

                    <ListOrdered class="h-4 w-4 text-slate-600" />

                </div>

                <div class="flex flex-col leading-tight">

                    <span class="text-sm font-semibold text-slate-700">
                        {{ ceremony.timelines?.length ?? 0 }}
                    </span>

                    <span class="text-[11px] text-slate-400">
                        {{ t('familyCustoms.ceremonySteps') }}
                    </span>

                </div>

            </div>

            <!-- Divider -->
            <div class="my-4 h-px w-full bg-slate-100"></div>

            <!-- Footer -->
            <div class="flex items-center justify-between">

                <!-- Label -->
                <div class="flex items-center gap-1.5 text-xs text-slate-400">

                    <Clock class="h-3.5 w-3.5" />

                    <span>{{ t('ceremonyType.traditional') }}</span>

                </div>

                <!-- Actions -->
                <div class="flex items-center gap-1">

                    <AppIconButton
                        :icon="Eye"
                        :label="t('ceremonyCard.viewCustom')"
                        variant="brand"
                        size="sm"
                        @click="emit('select', ceremony.ceremonyId)" />

                    <AppIconButton
                        :icon="Pencil"
                        :label="t('ceremonyCard.editCustom')"
                        variant="brand"
                        size="sm"
                        @click="emit('listener', ceremony.ceremonyId)" />

                    <AppIconButton :icon="Trash2" :label="t('ceremonyCard.deleteCustom')" variant="danger" size="sm" @click="handleDelete" />

                </div>

            </div>

        </div>

    </article>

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
<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import { computed, ref, watch } from 'vue'
import { Save, FolderTree, Scroll, FolderHeart, MapPin, Eye, ArrowLeft } from 'lucide-vue-next'
import type { FamilyCategoryReq, FamilyCategoryRes } from '@/shared/types/family/family-category.types'
import { t } from '@/shared/i18n'

interface Props {
    isOpen: boolean
    mode: 'add' | 'edit'
    data?: FamilyCategoryRes | null
    isLoading?: boolean
}

interface Emits {
    (e: 'close'): void
    (e: 'submit', payload: FamilyCategoryReq): void
}

const props = withDefaults(defineProps<Props>(), {
    data: null,
    isLoading: false
})

const emit = defineEmits<Emits>()

const form = ref<FamilyCategoryReq>({
    familyName: '',
    origin: '',
    description: '',
    isPublic: true
})

const errors = ref<Partial<Record<keyof FamilyCategoryReq, string>>>({})

const titleText = computed(() => (props.mode === 'add' ? t('createUpdateFamilyCategory.addFamilyCategory') : t('createUpdateFamilyCategory.updateFamilyCategory')))

const resetForm = () => {
    form.value = {
        familyName: '',
        origin: '',
        description: '',
        isPublic: true
    }
}

watch(
    () => props.data,
    (newData) => {
        if (newData && props.mode === 'edit') {
            form.value = {
                familyName: newData.familyName,
                origin: newData.origin,
                description: newData.description,
                isPublic: newData.isPublic
            }
        }
    },
    { deep: true }
)

watch(
    () => props.isOpen,
    (isOpen) => {
        if (!isOpen) {
            resetForm()
        }
    }
)

const validateForm = (): boolean => {
    errors.value = {}

    if (!form.value.familyName?.trim()) {
        errors.value.familyName = t('common.categoryNameIsRequired')
    }

    if (!form.value.origin?.trim()) {
        errors.value.origin = t('createUpdateFamilyCategory.originIsRequired')
    }

    if (!form.value.description?.trim()) {
        errors.value.description = t('createUpdateFamilyCategory.descriptionIsRequired')
    }

    return Object.keys(errors.value).length === 0
}

const handleSubmit = () => {
    if (!validateForm()) return

    emit('submit', {
        familyName: form.value.familyName.trim(),
        origin: form.value.origin.trim(),
        description: form.value.description.trim(),
        isPublic: form.value.isPublic
    })
}

const handleClose = () => {
    emit('close')
}
</script>

<template>
    <AppModal
        :open="isOpen"
        :title="titleText"
        :subtitle="t('createUpdateFamilyCategory.manageFamilyCategoriesByOrigin')"
        :icon="FolderHeart"
        @close="handleClose"
    >
        <form id="familyCategoryForm" class="space-y-6 pt-2" @submit.prevent="handleSubmit">
            <div class="space-y-1.5">
                <label class="app-label flex items-center gap-2">
                    <FolderTree :size="14" class="text-amber-600/70" />
                    {{ t('common.categoryName') }} <span class="text-red-400">*</span>
                </label>
                <input v-model="form.familyName" type="text" :placeholder="t('createUpdateFamilyCategory.eGNguyenClan')"
                    :disabled="isLoading"
                    class="app-control" :class="{ 'app-control--error': errors.familyName }" />
                <p v-if="errors.familyName" class="mt-1 ml-1 text-[10px] font-bold text-red-500 animate-in fade-in slide-in-from-top-1">
                    {{ errors.familyName }}
                </p>
            </div>

            <div class="space-y-1.5">
                <label class="app-label flex items-center gap-2">
                    <MapPin :size="14" class="text-amber-600/70" />
                    {{ t('createUpdateFamilyCategory.origin') }} <span class="text-red-400">*</span>
                </label>
                <input v-model="form.origin" type="text" :placeholder="t('createUpdateFamilyCategory.eGNamDinh')"
                    :disabled="isLoading"
                    class="app-control" :class="{ 'app-control--error': errors.origin }" />
                <p v-if="errors.origin" class="mt-1 ml-1 text-[10px] font-bold text-red-500 animate-in fade-in slide-in-from-top-1">
                    {{ errors.origin }}
                </p>
            </div>

            <div class="space-y-1.5">
                <label class="app-label flex items-center gap-2">
                    <Scroll :size="14" class="text-amber-600/70" />
                    {{ t('common.description') }} <span class="text-red-400">*</span>
                </label>
                <textarea v-model="form.description" rows="5"
                    :placeholder="t('createUpdateFamilyCategory.aShortDescriptionOfThis')"
                    :disabled="isLoading"
                    class="app-control" :class="{ 'app-control--error': errors.description }" />
                <p v-if="errors.description" class="mt-1 ml-1 text-[10px] font-bold text-red-500 animate-in fade-in slide-in-from-top-1">
                    {{ errors.description }}
                </p>
            </div>

            <label
                class="flex items-center gap-3 rounded-2xl border border-amber-100/30 bg-amber-50/40 p-4 text-xs font-bold text-slate-700">
                <Eye :size="16" class="text-amber-600" />
                <input v-model="form.isPublic" type="checkbox" :disabled="isLoading"
                    class="h-4 w-4  cursor-pointer accent-brand" />
                {{ t('createUpdateFamilyCategory.makeCategoryPublic') }}
            </label>
        </form>

        <template #footer>
            <div class="flex items-center justify-end gap-3">
                <AppButton :icon="ArrowLeft" variant="secondary" @click="handleClose" :disabled="isLoading">
                    {{ t('common.back') }}
                </AppButton>

                <AppButton :icon="Save" type="submit" :loading="isLoading" form="familyCategoryForm">
                    {{ mode === 'add' ? t('common.createCategory') : t('common.update') }}
                </AppButton>
            </div>
        </template>
    </AppModal>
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

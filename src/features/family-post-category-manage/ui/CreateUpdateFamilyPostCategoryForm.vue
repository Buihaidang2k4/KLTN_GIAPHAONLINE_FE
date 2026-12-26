<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import { ref, computed, watch } from 'vue'
import { Save, FolderTree, Scroll, ArrowLeft, Tags } from 'lucide-vue-next'
import type { PostCategoryReq, FamilyPostCategoryRes } from '@/shared/types/family/post-category.types'
import { t } from '@/shared/i18n'

interface Props {
    isOpen: boolean
    mode: 'create' | 'update'
    data?: FamilyPostCategoryRes | null
    isLoading?: boolean
}

interface Emits {
    (e: 'close'): void
    (e: 'submit', payload: PostCategoryReq): void
}

const props = withDefaults(defineProps<Props>(), {
    isLoading: false,
})

const emit = defineEmits<Emits>()

const form = ref<PostCategoryReq>({
    name: '',
    description: '',
})

const errors = ref<Partial<Record<keyof PostCategoryReq, string>>>({})

const titleText = computed(() => (props.mode === 'create' ? t('createUpdateFamilyPostCategory.addCategory') : t('createUpdateFamilyPostCategory.updateCategory')))

const resetForm = () => {
    // Mở ở chế độ sửa thì đổ lại dữ liệu, kể cả khi mở lại đúng danh mục vừa đóng
    const source = props.mode === 'update' ? props.data : null
    form.value = {
        name: source?.name ?? '',
        description: source?.description ?? '',
    }
    errors.value = {}
}

watch(() => [props.isOpen, props.data] as const, ([isOpen]) => {
    if (isOpen) resetForm()
}, { immediate: true })

// Người dùng gõ lại thì bỏ thông báo lỗi của ô đó
watch(() => form.value.name, () => delete errors.value.name)
watch(() => form.value.description, () => delete errors.value.description)

const validateForm = (): boolean => {
    errors.value = {}

    if (!form.value.name?.trim()) {
        errors.value.name = t('common.categoryNameIsRequired')
    }

    if (!form.value.description?.trim()) {
        errors.value.description = t('createUpdateFamilyCategory.descriptionIsRequired')
    }

    return Object.keys(errors.value).length === 0
}

const handleSubmit = () => {
    if (!validateForm()) return

    emit('submit', {
        name: form.value.name.trim(),
        description: form.value.description.trim(),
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
        :subtitle="t('createUpdateFamilyPostCategory.organiseFamilyPostsDocumentsAnd')"
        :icon="Tags"
        @close="handleClose"
    >
        <!-- Subtle Decoration -->

        <!-- Header -->

        <!-- Form Body -->

            <form id="categoryForm" @submit.prevent="handleSubmit" class="space-y-6 pt-2">

                <!-- Tên danh mục -->
                <div class="space-y-1.5">
                    <label class="app-label flex items-center gap-2">
                        <FolderTree :size="14" class="text-amber-600/70" />
                        {{ t('createUpdateFamilyPostCategory.categoryName') }} <span class="text-red-400">*</span>
                    </label>
                    <input v-model="form.name" type="text" maxlength="255" :placeholder="t('createUpdateFamilyPostCategory.eGFamilyNews')"
                        :disabled="isLoading"
                        class="app-control" :class="{ 'app-control--error': errors.name }" />
                    <p v-if="errors.name" class="mt-1 ml-1 block text-[10px] font-bold text-red-500 animate-in fade-in slide-in-from-top-1">
                        {{ errors.name }}
                    </p>
                </div>

                <!-- Mô tả -->
                <div class="space-y-1.5">
                    <label class="app-label flex items-center gap-2">
                        <Scroll :size="14" class="text-amber-600/70" />
                        {{ t('createUpdateFamilyPostCategory.categoryDescription') }} <span class="text-red-400">*</span>
                    </label>
                    <textarea v-model="form.description" rows="5" maxlength="255"
                        :placeholder="t('createUpdateFamilyPostCategory.aShortDescriptionOfThe')"
                        :disabled="isLoading"
                        class="app-control" :class="{ 'app-control--error': errors.description }" />
                    <p v-if="errors.description" class="mt-1 ml-1 block text-[10px] font-bold text-red-500 animate-in fade-in slide-in-from-top-1">
                        {{ errors.description }}
                    </p>
                </div>

                <!-- Info Note -->
                <div class="mt-6 p-4 bg-amber-50/40 rounded-2xl border border-amber-100/30 flex items-start gap-3">
                    <Scroll :size="16" class="text-amber-600 shrink-0 mt-0.5" />
                    <div>
                        <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{{ t('createUpdateFamilyPostCategory.tip') }}</p>
                        <p class="text-[11px] font-bold text-slate-700 leading-relaxed">
                            {{ t('createUpdateFamilyPostCategory.keepCategoryNamesShortAnd') }}
                        </p>
                    </div>
                </div>
            </form>

        <!-- Fixed Footer Actions -->

        <!-- Decorative footer line -->

        <template #footer>
            <div class="flex items-center justify-end gap-3">
                <AppButton :icon="ArrowLeft" variant="secondary" @click="handleClose" :disabled="isLoading">
                    {{ t('common.back') }}
                </AppButton>

                <AppButton :icon="Save" type="submit" :loading="isLoading" form="categoryForm">
                    {{ mode === 'create' ? t('common.createCategory') : t('common.update') }}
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

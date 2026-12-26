<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import type { AlbumReq, AlbumRes } from '@/shared/types/family/album.types'
import { formatDate } from '@/shared/utils/format-date'
import { toTypedSchema } from '@vee-validate/zod'
import { ErrorMessage, Field, useForm } from 'vee-validate'
import { computed, watch } from 'vue'
import { z } from 'zod'
import { Save, FolderPlus, History, Scroll, ArrowLeft } from 'lucide-vue-next'
import { t } from '@/shared/i18n'

const props = defineProps<{
    show: boolean
    mode: 'create' | 'update'
    album?: AlbumRes | null
    familyId?: number | null
    isLoading?: boolean
}>()

const emit = defineEmits<{
    create: [data: AlbumReq]
    update: [data: AlbumReq]
    close: []
}>()

const initialValues = computed(() => ({
    title: props.album?.title ?? '',
    description: props.album?.description ?? ''
}))

const validationSchema = toTypedSchema(
    z.object({
        title: z
            .string()
            .trim()
            .min(1, t('createOrUpdateAlbum.pleaseEnterTheAlbumName'))
            .max(255, t('createOrUpdateAlbum.albumNameMustNotExceed')),

        description: z
            .string()
            .trim()
            .min(1, t('createOrUpdateAlbum.pleaseEnterADescription'))
            .max(2000, t('createOrUpdateAlbum.descriptionMustNotExceed2000'))
    })
)

const { resetForm, handleSubmit, meta } = useForm({
    initialValues: initialValues.value,
    validationSchema
})

watch(
    () => props.album,
    (val) => {
        resetForm({
            values: {
                title: val?.title ?? '',
                description: val?.description ?? ''
            }
        })
    },
    { immediate: true }
)

const titleText = computed(() =>
    props.mode === 'create' ? t('createOrUpdateAlbum.createAlbum') : t('createOrUpdateAlbum.editAlbum')
)

const handleClose = () => {
    emit('close')
}

const onSubmit = handleSubmit((values) => {
    const payload: AlbumReq = {
        title: values.title.trim(),
        description: values.description.trim()
    }

    if (props.mode === 'create') {
        emit('create', payload)
        return
    }

    emit('update', payload)
})
</script>

<template>
    <AppModal
        :open="show"
        :title="titleText"
        :subtitle="t('createOrUpdateAlbum.organiseYourFamilysPreciousPhotos')"
        :icon="FolderPlus"
        size="lg"
        @close="handleClose"
    >
        <!-- Subtle Decoration -->

        <!-- Header -->

        <!-- Form Body -->

            <form id="albumForm" :key="mode + (album?.albumId ?? 'new')" @submit.prevent="onSubmit" class="space-y-6 pt-2">

                <!-- Tên Album -->
                <div class="space-y-1.5">
                    <label class="app-label flex items-center gap-2">
                        <FolderPlus :size="14" class="text-amber-600/70" />
                        {{ t('createOrUpdateAlbum.albumName') }} <span class="text-red-400">*</span>
                    </label>
                    <Field name="title" type="text" :placeholder="t('createOrUpdateAlbum.eGGreatGrandfathersLongevity')"
                        validate-on-blur
                        class="app-control w-full" />
                    <ErrorMessage name="title" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                </div>

                <!-- Mô tả -->
                <div class="space-y-1.5">
                    <label class="app-label flex items-center gap-2">
                        <Scroll :size="14" class="text-amber-600/70" />
                        {{ t('createOrUpdateAlbum.notesMeaning') }} <span class="text-red-400">*</span>
                    </label>
                    <Field as="textarea" name="description" rows="4" validate-on-blur
                        :placeholder="t('createOrUpdateAlbum.shareTheStoryOrSpecial')"
                        class="app-control w-full resize-none" />
                    <ErrorMessage name="description" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                </div>

                <!-- Audit Info -->
                <div v-if="album"
                    class="flex items-center justify-between p-4 bg-amber-50/40 rounded-2xl border border-amber-100/30">
                    <div class="flex items-center gap-3">
                        <div class="p-2 bg-white rounded-xl shadow-sm">
                            <History :size="16" class="text-amber-600" />
                        </div>
                        <div class="flex flex-col">
                            <span class="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{{ t('createOrUpdateAlbum.lastUpdated') }}</span>
                            <span class="text-[11px] font-bold text-slate-700">{{ formatDate(album.updatedAt) }}</span>
                        </div>
                    </div>
                    <span class="text-[10px] font-bold text-amber-700/60 uppercase">{{ t('createOrUpdateAlbum.synced') }}</span>
                </div>
            </form>

        <!-- Fixed Footer Actions -->

        <!-- Decorative footer line -->

        <template #footer>
            <div class="flex items-center justify-end gap-3">
                <AppButton :icon="ArrowLeft" variant="secondary" @click="handleClose">
                    {{ t('common.back') }}
                </AppButton>

                <AppButton
                    :icon="Save"
                    type="submit"
                    :loading="isLoading"
                    form="albumForm"
                    :disabled="isLoading || !meta.valid">
                    {{ mode === 'create' ? t('createOrUpdateAlbum.createNow') : t('common.update') }}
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
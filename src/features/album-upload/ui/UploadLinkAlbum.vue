<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import { toTypedSchema } from '@vee-validate/zod'
import { ErrorMessage, Field, useForm } from 'vee-validate'
import { watch } from 'vue'
import { z } from 'zod'
import { X, Link, Type } from 'lucide-vue-next'
import { t } from '@/shared/i18n'

const props = defineProps<{
    show: boolean
    albumId: number
    isLoading?: boolean
}>()

const emit = defineEmits<{
    close: []
    submit: [data: { albumId: number, url: string; title?: string }]
}>()

const validationSchema = toTypedSchema(
    z.object({
        url: z
            .string()
            .trim()
            .min(1, t('uploadLinkAlbum.pleaseEnterALink'))
            .url(t('uploadLinkAlbum.invalidLinkPleaseEnterThe')),
        title: z
            .string()
            .trim()
            .max(255, t('uploadLinkAlbum.titleMustNotExceed255'))
            .optional()
            .nullable()
    })
)

const { resetForm, handleSubmit, meta } = useForm({
    initialValues: {
        url: '',
        title: ''
    },
    validationSchema
})

watch(
    () => props.show,
    (val) => {
        if (val) {
            resetForm({
                values: {
                    url: '',
                    title: ''
                }
            })
        }
    }
)

const handleClose = () => {
    emit('close')
}

const onSubmit = handleSubmit((values) => {
    emit('submit', {
        albumId: props.albumId,
        url: values.url.trim(),
        title: values.title?.trim() || undefined
    })
})
</script>

<template>
    <AppModal
        :open="show"
        :title="t('uploadLinkAlbum.addAMediaLink')"
        :subtitle="t('uploadLinkAlbum.addAYoutubeVideoGoogle')"
        :icon="Link"
        size="lg"
        @close="handleClose"
    >
        <!-- Header -->

        <!-- Form Body -->

            <form id="linkForm" @submit.prevent="onSubmit" class="space-y-6 pt-2">

                <!-- Đường dẫn (URL) -->
                <div class="space-y-1.5">
                    <label
                        class="app-label flex items-center gap-2">
                        <Link :size="14" class="text-amber-600/70" />
                        {{ t('uploadLinkAlbum.linkUrl') }} <span class="text-red-400">*</span>
                    </label>
                    <Field name="url" type="url" placeholder="VD: https://youtube.com/watch?v=..."
                        validate-on-blur
                        class="app-control w-full" />
                    <ErrorMessage name="url" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                </div>

                <!-- Tiêu đề (Optional) -->
                <div class="space-y-1.5">
                    <label
                        class="app-label flex items-center gap-2">
                        <Type :size="14" class="text-amber-600/70" />
                        {{ t('uploadLinkAlbum.titleOptional') }}
                    </label>
                    <Field name="title" type="text" :placeholder="t('uploadLinkAlbum.eGAnniversaryVideo2024')" validate-on-blur
                        class="app-control w-full" />
                    <ErrorMessage name="title" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                </div>
            </form>

        <!-- Fixed Footer Actions -->

        <!-- Decorative footer line -->

        <template #footer>
            <div class="flex items-center justify-end gap-3">
                <AppButton :icon="X" variant="secondary" @click="handleClose" :disabled="isLoading">
                    {{ t('common.cancel2') }}
                </AppButton>

                <AppButton
                    :icon="Link"
                    type="submit"
                    :loading="isLoading"
                    form="linkForm"
                    :disabled="isLoading || !meta.valid">
                    {{ t('uploadLinkAlbum.addLink') }}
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
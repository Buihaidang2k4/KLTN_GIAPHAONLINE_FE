<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import { useUpdateArticleCategoryMutation } from '@/entities/article/api/useArticleCategory'
import type { ArticleCategoryRes } from '@/shared/types/article-category/article-category.types'
import { notify } from '@/shared/utils/notify'
import { toTypedSchema } from '@vee-validate/zod'
import { FolderTree, Hash, X, Save } from 'lucide-vue-next'
import { ErrorMessage, Field, useForm } from 'vee-validate'
import { watch } from 'vue'
import { z } from 'zod'
import { t } from '@/shared/i18n'

const props = defineProps<{
    show: boolean
    category: ArticleCategoryRes | null
}>()

const emit = defineEmits<{
    close: []
    success: []
}>()

const validationSchema = toTypedSchema(
    z.object({
        name: z.string().trim()
            .min(1, t('common.categoryNameIsRequired'))
            .max(255, 'CATEGORY_NAME_TOO_LONG'),
        description: z.string().trim().optional(),
        displayOrder: z.coerce.number()
            .min(0, t('createArticleCategory.displayOrderMustNotBe'))
    })
)

const { resetForm, handleSubmit } = useForm({
    initialValues: {
        name: '',
        description: '',
        displayOrder: 0
    },
    validationSchema
})

const updateMutation = useUpdateArticleCategoryMutation()
const isUpdating = updateMutation.isPending

watch(
    [() => props.show, () => props.category],
    ([show, category]) => {
        if (!show || !category) return

        resetForm({
            values: {
                name: category.name ?? '',
                description: category.description ?? '',
                displayOrder: category.displayOrder ?? 0
            }
        })
    },
    { immediate: true }
)

const handleClose = () => {
    resetForm()
    emit('close')
}

const onSubmit = handleSubmit(async (values) => {
    if (!props.category) return

    try {
        await updateMutation.mutateAsync({
            articleCategoryId: props.category.articleCategoryId,
            data: {
                name: values.name,
                description: values.description || null,
                displayOrder: Number(values.displayOrder)
            }
        })

        notify.success(t('notify.success'), t('updateArticleCategory.articleCategoryUpdated'))
        emit('success')
        handleClose()
    } catch (err: any) {
        notify.error(t('common.failed'), err.response?.data?.message || t('updateArticleCategory.somethingWentWrongWhileUpdating'))
    }
})
</script>

<template>
    <AppModal
        :open="show"
        :title="t('updateArticleCategory.updateArticleCategory')"
        :subtitle="category ? `#${category.articleCategoryId} - ${category.slug}` : undefined"
        :icon="FolderTree"
        size="sm"
        @close="handleClose"
    >
        <form @submit.prevent="onSubmit">
            <div class="space-y-4">
                <div class="space-y-1.5">
                    <label class="app-label block">
                        {{ t('common.categoryName') }} <span class="text-red-500">*</span>
                    </label>
                    <Field name="name" type="text"
                        class="app-control w-full" />
                    <ErrorMessage name="name" class="text-xs text-red-500 font-semibold mt-1 block" />
                </div>

                <div class="space-y-1.5">
                    <label class="app-label block">{{ t('common.description') }}</label>
                    <Field as="textarea" name="description" rows="3"
                        class="app-control w-full resize-none" />
                </div>

                <div class="space-y-1.5">
                    <label class="app-label block">
                        {{ t('common.displayOrder') }} <span class="text-red-500">*</span>
                    </label>
                    <div class="relative">
                        <Hash class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <Field name="displayOrder" type="number" min="0"
                            class="app-control w-full pl-10" />
                    </div>
                    <ErrorMessage name="displayOrder" class="text-xs text-red-500 font-semibold mt-1 block" />
                </div>
            </div>

            <div class="mt-6 flex gap-3">
                <AppButton :icon="X" variant="secondary" class="flex-1" @click="handleClose">
                    {{ t('common.cancel2') }}
                </AppButton>
                <AppButton :icon="Save" type="submit" :loading="isUpdating" class="flex-1">
                    {{ t('common.saveChanges') }}
                </AppButton>
            </div>
        </form>
    </AppModal>
</template>


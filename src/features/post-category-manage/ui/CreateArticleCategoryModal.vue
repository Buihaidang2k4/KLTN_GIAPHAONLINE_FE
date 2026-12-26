<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import { useCreateArticleCategoryMutation } from '@/entities/article/api/useArticleCategory'
import { notify } from '@/shared/utils/notify'
import { toTypedSchema } from '@vee-validate/zod'
import { FolderTree, Hash, X, Plus } from 'lucide-vue-next'
import { ErrorMessage, Field, useForm } from 'vee-validate'
import { watch } from 'vue'
import { z } from 'zod'
import { t } from '@/shared/i18n'

const props = defineProps<{
    show: boolean
    defaultDisplayOrder?: number
}>()

const emit = defineEmits<{
    close: []
    success: []
}>()

const validationSchema = toTypedSchema(
    z.object({
        name: z.string().trim()
            .min(1, t('common.categoryNameIsRequired'))
            .min(2, t('createArticleCategory.categoryNameMustBe2'))
            .max(100, t('createArticleCategory.categoryNameMustBe2')),
        description: z.string().trim().optional(),
        displayOrder: z.coerce.number()
            .min(0, t('createArticleCategory.displayOrderMustNotBe'))
    })
)

const { resetForm, handleSubmit } = useForm({
    initialValues: {
        name: '',
        description: '',
        displayOrder: props.defaultDisplayOrder ?? 0
    },
    validationSchema
})

const createMutation = useCreateArticleCategoryMutation()
const isCreating = createMutation.isPending

watch(
    () => props.show,
    (show) => {
        if (!show) return

        resetForm({
            values: {
                name: '',
                description: '',
                displayOrder: props.defaultDisplayOrder ?? 0
            }
        })
    }
)

const handleClose = () => {
    resetForm()
    emit('close')
}

const onSubmit = handleSubmit(async (values) => {
    try {
        await createMutation.mutateAsync({
            name: values.name,
            description: values.description || null,
            displayOrder: Number(values.displayOrder)
        })

        notify.success(t('notify.success'), t('createArticleCategory.articleCategoryCreated'))
        emit('success')
        handleClose()
    } catch (err: any) {
        notify.error(t('common.failed'), err.response?.data?.message || t('createArticleCategory.somethingWentWrongWhileCreating'))
    }
})
</script>

<template>
    <AppModal
        :open="show"
        :title="t('createArticleCategory.addArticleCategory')"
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
                    <Field name="name" type="text" :placeholder="t('createArticleCategory.eGUserGuide')"
                        class="app-control w-full" />
                    <ErrorMessage name="name" class="text-xs text-red-500 font-semibold mt-1 block" />
                </div>

                <div class="space-y-1.5">
                    <label class="app-label block">{{ t('common.description') }}</label>
                    <Field as="textarea" name="description" rows="3" :placeholder="t('createArticleCategory.enterAShortDescription')"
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
                <AppButton :icon="Plus" type="submit" :loading="isCreating" class="flex-1">
                    {{ t('common.createCategory') }}
                </AppButton>
            </div>
        </form>
    </AppModal>
</template>


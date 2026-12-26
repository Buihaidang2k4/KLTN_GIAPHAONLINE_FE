<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import type { CreatePermissionReq } from '@/shared/types/auth/permission.types'
import { toTypedSchema } from '@vee-validate/zod'
import { ErrorMessage, Field, useForm } from 'vee-validate'
import { z } from 'zod'
import { ShieldPlus, ArrowLeft, Plus } from 'lucide-vue-next'
import { t } from '@/shared/i18n'
import { ROLE_SCOPE_TYPE } from '@/shared/constants/type.constants'

const props = defineProps<{
    show: boolean
    isLoading?: boolean
}>()

const emit = defineEmits<{
    create: [data: CreatePermissionReq]
    close: []
}>()

const scopeTypes = [
    { value: ROLE_SCOPE_TYPE.SYSTEM, label: t('common.systemSystem') },
    { value: ROLE_SCOPE_TYPE.FAMILY, label: t('common.familyFamily') }
]

const validationSchema = toTypedSchema(
    z.object({
        name: z
            .string()
            .trim()
            .min(1, t('createPermission.pleaseEnterThePermissionIdentifier'))
            .max(50, t('createPermission.identifierMustNotExceed50'))
            .regex(/^[A-Z0-9_]+$/, t('createPermission.identifierMayOnlyContainUppercase')),
        scopeType: z.nativeEnum(ROLE_SCOPE_TYPE),
        description: z
            .string()
            .trim()
            .max(255, t('common.descriptionMustNotExceed255'))
            .optional()
    })
)

const { resetForm, handleSubmit, meta } = useForm({
    initialValues: {
        name: '',
        scopeType: ROLE_SCOPE_TYPE.SYSTEM,
        description: ''
    },
    validationSchema
})

const handleClose = () => {
    resetForm()
    emit('close')
}

const onSubmit = handleSubmit((values) => {
    emit('create', {
        name: values.name,
        scopeType: values.scopeType,
        description: values.description || undefined
    })
})
</script>

<template>
    <AppModal
        :open="show"
        :title="t('createPermission.addANewPermission')"
        :subtitle="t('createPermission.defineAFineGrainedPermission')"
        :icon="ShieldPlus"
        size="sm"
        @close="handleClose"
    >
        <!-- Subtle Ornaments -->

        <!-- Header Section -->

        <!-- Form Body -->
        <form @submit.prevent="onSubmit">
            <div class="space-y-4">
                <!-- Tên quyền (Name) -->
                <div class="space-y-1.5">
                    <label class="app-label flex items-center gap-2">
                        {{ t('createPermission.identifierKey') }} <span class="text-red-400">*</span>
                    </label>
                    <Field name="name" type="text" :placeholder="t('createPermission.exampleFamPostDelete')" validate-on-blur
                        class="app-control w-full font-mono" />
                    <ErrorMessage name="name" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                </div>

                <!-- Phạm vi (Scope Type) -->
                <div class="space-y-1.5">
                    <label class="app-label flex items-center gap-2">
                        {{ t('common.scope') }} <span class="text-red-400">*</span>
                    </label>
                    <Field as="select" name="scopeType" validate-on-blur
                        class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-500/5 transition-all appearance-none cursor-pointer shadow-sm">
                        <option v-for="item in scopeTypes" :key="item.value" :value="item.value">
                            {{ item.label }}
                        </option>
                    </Field>
                    <ErrorMessage name="scopeType" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                </div>

                <!-- Mô tả chi tiết -->
                <div class="space-y-1.5">
                    <label class="app-label flex items-center gap-2">
                        {{ t('common.detailedDescription') }}
                    </label>
                    <Field as="textarea" name="description" rows="3" validate-on-blur
                        :placeholder="t('createPermission.describeClearlyWhatThisPermission')"
                        class="app-control w-full resize-none" />
                    <ErrorMessage name="description" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                </div>
            </div>

            <!-- Action Buttons -->
            <div class="mt-8 flex items-center justify-center gap-3">
                <AppButton :icon="ArrowLeft" variant="secondary" class="flex-1" @click="handleClose">
                    {{ t('common.back') }}
                </AppButton>

                <AppButton :icon="Plus" type="submit" :loading="isLoading" :disabled="isLoading || !meta.valid">
                    {{ t('createPermission.createPermission') }}
                </AppButton>
            </div>
        </form>
    </AppModal>
</template>


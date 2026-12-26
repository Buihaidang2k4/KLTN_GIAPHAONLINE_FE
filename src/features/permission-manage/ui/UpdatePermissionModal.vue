<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import type { PermissionRes, UpdatePermissionReq } from '@/shared/types/auth/permission.types'
import { toTypedSchema } from '@vee-validate/zod'
import { ErrorMessage, Field, useForm } from 'vee-validate'
import { watch } from 'vue'
import { z } from 'zod'
import { ShieldCheck, ArrowLeft, Save } from 'lucide-vue-next'
import { t } from '@/shared/i18n'
import { ROLE_SCOPE_TYPE } from '@/shared/constants/type.constants'
import { type RoleScopeType } from '@/shared/constants/type.constants'

const props = defineProps<{
    show: boolean
    permission: PermissionRes | null
    isLoading?: boolean
}>()

const emit = defineEmits<{
    update: [data: UpdatePermissionReq]
    close: []
}>()

const scopeTypes = [
    { value: ROLE_SCOPE_TYPE.SYSTEM, label: t('common.systemSystem') },
    { value: ROLE_SCOPE_TYPE.FAMILY, label: t('common.familyFamily') }
]

const validationSchema = toTypedSchema(
    z.object({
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
        scopeType: (props.permission?.scopeType ?? ROLE_SCOPE_TYPE.SYSTEM) as RoleScopeType,
        description: props.permission?.description ?? ''
    },
    validationSchema
})

watch(
    () => props.permission,
    (val) => {
        if (val) {
            resetForm({
                values: {
                    scopeType: val.scopeType as RoleScopeType,
                    description: val.description ?? ''
                }
            })
        }
    },
    { immediate: true }
)

const handleClose = () => {
    emit('close')
}

const onSubmit = handleSubmit((values) => {
    emit('update', {
        scopeType: values.scopeType,
        description: values.description || undefined
    })
})
</script>

<template>
    <AppModal
        :open="show"
        :title="t('updatePermission.updatePermission')"
        :subtitle="t('updatePermission.updateInformationForPermissionName', { name: permission?.name })"
        :icon="ShieldCheck"
        size="sm"
        @close="handleClose"
    >
        <!-- Subtle Ornaments -->

        <!-- Header Section -->

        <!-- Form Body -->
        <form @submit.prevent="onSubmit">
            <div class="space-y-4">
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

                <AppButton :icon="Save" type="submit" :loading="isLoading" :disabled="isLoading || !meta.valid">
                    {{ t('common.update') }}
                </AppButton>
            </div>
        </form>
    </AppModal>
</template>


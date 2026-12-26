<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import type { RoleRes, UpdateRoleReq } from '@/shared/types/auth/role.types'
import { toTypedSchema } from '@vee-validate/zod'
import { ErrorMessage, Field, useForm } from 'vee-validate'
import { watch, ref, computed } from 'vue'
import { z } from 'zod'
import { ShieldCheck, Search, Check, ArrowLeft, Save } from 'lucide-vue-next'
import { usePermissionsQuery } from '@/entities/permission/api/usePermissions'
import { t } from '@/shared/i18n'
import { ROLE_SCOPE_TYPE } from '@/shared/constants/type.constants'
import { enumName } from '@/shared/constants/type.constants'

const props = defineProps<{
    show: boolean
    role: RoleRes | null
    isLoading?: boolean
}>()

const emit = defineEmits<{
    update: [data: UpdateRoleReq]
    close: []
}>()

// Search permissions query
const permSearch = ref('')

// Load all permissions to select from
const scopeType = computed(() => {
    return props.role?.scopeType
})
const { data: allPermsData, isLoading: isPermsLoading } = usePermissionsQuery(scopeType);

// Safely extract flat array of permissions from backend
const allPermissions = computed(() => {
    const d = allPermsData.value?.data
    return Array.isArray(d) ? d : []
})


// Filter permissions based on user search input
const filteredPermissionsList = computed(() => {
    if (!permSearch.value) return allPermissions.value
    const search = permSearch.value.toLowerCase()
    return allPermissions.value.filter(p =>
        p.name.toLowerCase().includes(search) ||
        (p.description && p.description.toLowerCase().includes(search))
    )
})

const validationSchema = toTypedSchema(
    z.object({
        description: z
            .string()
            .trim()
            .max(255, t('common.descriptionMustNotExceed255')),
        permissions: z
            .array(z.string())
            .default([])
    })
)

const { resetForm, handleSubmit, meta, values, setFieldValue } = useForm({
    initialValues: {
        description: '',
        permissions: [] as string[]
    },
    validationSchema
})

watch(
    () => [props.role, allPermsData.value] as const,
    ([val]) => {
        if (val && !isPermsLoading.value) {
            resetForm({
                values: {
                    description: val.description ?? '',
                    permissions: val.permissions ? val.permissions.map(p => p.name) : []
                }
            })
        }
    },
    { immediate: true, deep: true }
)

const handleClose = () => {
    emit('close')
}

const togglePermission = (permName: string) => {
    const current = [...(values.permissions ?? [])]
    const idx = current.indexOf(permName)
    if (idx > -1) {
        current.splice(idx, 1)
    } else {
        current.push(permName)
    }
    setFieldValue('permissions', current)
}

const onSubmit = handleSubmit((formValues) => {
    emit('update', {
        description: formValues.description,
        permissions: formValues.permissions
    })
})
</script>

<template>
    <AppModal
        :open="show"
        :title="t('updateRole.updateRolePermissions')"
        :subtitle="t('updateRole.adjustTheDescriptionAndPermissions', { name: role?.name })"
        :icon="ShieldCheck"
        size="lg"
        @close="handleClose"
    >
        <!-- Subtle Ornaments -->

        <!-- Header Section -->

        <!-- Form Body -->
        <form class="flex flex-col" @submit.prevent="onSubmit">
            <div class="p-6 space-y-5 flex-1">
                <!-- Mô tả chi tiết -->
                <div class="space-y-1.5">
                    <label
                        class="app-label flex items-center gap-2">
                        {{ t('common.detailedDescription') }} <span class="text-red-400">*</span>
                    </label>
                    <Field as="textarea" name="description" rows="2" validate-on-blur
                        :placeholder="t('updateRole.describeClearlyWhatThisRole')"
                        class="app-control w-full resize-none" />
                    <ErrorMessage name="description"
                        class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                </div>

                <!-- Phân quyền (Permissions Selector) -->
                <div class="space-y-2">
                    <div class="flex items-center justify-between ml-1">
                        <label
                            class="app-label flex items-center gap-2">
                            {{ t('updateRole.assignPermissionsCount', { count: values.permissions?.length ?? 0 }) }}
                        </label>
                        <span v-if="isPermsLoading"
                            class="text-[10px] font-medium text-amber-600 flex items-center gap-1">
                            <span
                                class="w-2 h-2 border border-amber-600 border-t-transparent rounded-full animate-spin"></span>
                            {{ t('common.loading') }}
                        </span>
                    </div>

                    <!-- Permission Filter Search Box -->
                    <div class="relative w-full">
                        <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input v-model="permSearch" type="text" :placeholder="t('updateRole.searchPermissions')"
                            class="app-control w-full pl-9" />
                    </div>

                    <!-- Custom List of Checkbox Items -->
                    <div
                        class="border border-slate-100 rounded-2xl bg-slate-50/50 p-2 max-h-[220px] divide-y divide-slate-100 shadow-inner">
                        <div v-for="perm in filteredPermissionsList" :key="perm.name"
                            @click="togglePermission(perm.name)"
                            class="flex items-start gap-3 p-2.5 rounded-lg hover:bg-amber-50/40 cursor-pointer transition-colors group">

                            <!-- Custom Checkbox -->
                            <div :class="[
                                'w-4 h-4 rounded-md border flex items-center justify-center flex-shrink-0 transition-all mt-0.5',
                                values.permissions?.includes(perm.name)
                                    ? 'bg-amber-600 border-amber-600 text-white shadow-sm'
                                    : 'border-slate-300 bg-white group-hover:border-amber-400'
                            ]">
                                <Check v-if="values.permissions?.includes(perm.name)" :size="10"
                                    stroke-width="4" />
                            </div>

                            <!-- Text Details -->
                            <div class="space-y-0.5 min-w-0">
                                <div class="flex items-center gap-1.5">
                                    <span
                                        class="font-mono text-xs font-bold text-slate-800 break-all">{{ perm.name }}</span>
                                    <span :class="[
                                        'px-1.5 py-0.2 rounded text-[7px] font-black uppercase tracking-wider border',
                                        perm.scopeType === ROLE_SCOPE_TYPE.SYSTEM
                                            ? 'bg-blue-50 text-blue-600 border-blue-100'
                                            : 'bg-orange-50 text-orange-600 border-orange-100'
                                    ]">
                                        {{ enumName(ROLE_SCOPE_TYPE, perm.scopeType) }}
                                    </span>
                                </div>
                                <p class="text-[10px] text-slate-400 font-medium leading-relaxed truncate">
                                    {{ perm.description || t('updateRole.noDetailedDescription') }}
                                </p>
                            </div>
                        </div>
                        <div v-if="filteredPermissionsList.length === 0"
                            class="py-8 text-center text-xs font-semibold text-slate-400">
                            {{ t('updateRole.noMatchingPermissionsFound') }}
                        </div>
                    </div>
                </div>
            </div>

            <!-- Action Buttons -->
            <div
                class="p-6 bg-slate-50 border-t border-amber-100/40 flex items-center justify-center gap-3 flex-shrink-0">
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


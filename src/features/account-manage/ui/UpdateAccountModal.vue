<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import { getApiErrorMessage } from '@/shared/utils/get-api-error-message'
import AppButton from '@/shared/ui/AppButton.vue'
import type { AccountRes } from '@/shared/types/account/account.types'
import { toTypedSchema } from '@vee-validate/zod'
import { ErrorMessage, Field, useForm } from 'vee-validate'
import { z } from 'zod'
import { X, User, Phone, Shield, Save } from 'lucide-vue-next'
import { computed, watch, ref } from 'vue'
import { useRolesQuery } from '@/entities/user/api/useRoles'
import {
    useUpdateAccountMutation,
    useAddRoleMutation,
    useRemoveRoleMutation
} from '@/entities/user/api/useAccount'
import { notify } from '@/shared/utils/notify'
import { t } from '@/shared/i18n'
import { ROLE_SCOPE_TYPE } from '@/shared/constants/type.constants'
import { enumName } from '@/shared/constants/type.constants'

const props = defineProps<{
    show: boolean
    account: AccountRes | null
}>()

const emit = defineEmits<{
    close: []
    success: []
}>()

// Fetch all available roles in the system
const roleScope = computed(() => props.account?.roles?.[0]?.scopeType)

const { data: rolesData, isLoading: isLoadingRoles } = useRolesQuery('', roleScope, { page: 0, size: 100 })
const allRoles = computed(() => rolesData.value?.data?.items ?? [])

const validationSchema = toTypedSchema(
    z.object({
        fullName: z.string().trim().min(1, t('updateAccount.pleaseEnterAFullName')),
        phoneNumber: z.string().trim().regex(/^[0-9+]{9,11}$/, t('updateAccount.invalidPhoneNumber911'))
    })
)

const { resetForm, handleSubmit } = useForm({
    initialValues: {
        fullName: '',
        phoneNumber: ''
    },
    validationSchema
})

// Keep track of selected roles reactive state
const selectedRoleNames = ref<string[]>([])
const isSaving = ref(false)

watch(
    [() => props.account, () => props.show],
    ([acc, show]) => {
        if (show && acc) {
            resetForm({
                values: {
                    fullName: acc.fullName || '',
                    phoneNumber: acc.phoneNumber || ''
                }
            })
            // Map role names from original user
            selectedRoleNames.value = acc.roles ? acc.roles.map(r => r.name) : []
        }
    },
    { immediate: true }
)

const handleClose = () => {
    resetForm()
    emit('close')
}

// Mutations
const updateAccountMutation = useUpdateAccountMutation()
const addRoleMutation = useAddRoleMutation()
const removeRoleMutation = useRemoveRoleMutation()

const onSubmit = handleSubmit(async (formValues) => {
    if (!props.account) return

    isSaving.value = true
    const accountId = props.account.accountId

    try {
        // 1. Update Profile (Name & Phone)
        await updateAccountMutation.mutateAsync({
            accountId,
            data: {
                fullName: formValues.fullName,
                phoneNumber: formValues.phoneNumber
            }
        })

        // 2. Diff and update Roles
        const originalRoles = props.account.roles ? props.account.roles.map(r => r.name) : []
        const addedRoles = selectedRoleNames.value.filter(r => !originalRoles.includes(r))
        const removedRoles = originalRoles.filter(r => !selectedRoleNames.value.includes(r))

        // Execute role modifications concurrently
        const rolePromises = [
            ...addedRoles.map(roleName => addRoleMutation.mutateAsync({ accountId, roleName })),
            ...removedRoles.map(roleName => removeRoleMutation.mutateAsync({ accountId, roleName }))
        ]

        if (rolePromises.length > 0) {
            await Promise.all(rolePromises)
        }

        notify.success(t('notify.success'), t('updateAccount.accountAndRolesUpdated'))
        emit('success')
        handleClose()
    } catch (err: any) {
        const errorMsg = getApiErrorMessage(err)
        notify.error(t('common.failed'), errorMsg)
    } finally {
        isSaving.value = false
    }
})

// Toggle role selection
const toggleRole = (roleName: string) => {
    const idx = selectedRoleNames.value.indexOf(roleName)
    if (idx > -1) {
        selectedRoleNames.value.splice(idx, 1)
    } else {
        selectedRoleNames.value.push(roleName)
    }
}
</script>

<template>
    <AppModal
        :open="show"
        :title="t('updateAccount.updateAccountRoles')"
        :subtitle="account ? t('updateAccount.editBasicInformationAndRole', { email: account.email }) : undefined"
        :icon="User"
        @close="handleClose"
    >
        <!-- Ornaments -->

        <!-- Header -->

        <!-- Form Body -->
        <form @submit.prevent="onSubmit">
            <div class="space-y-4 px-1">
                <!-- Họ và tên (fullName) -->
                <div class="space-y-1.5">
                    <label class="app-label block">{{ t('common.fullName') }}
                        <span class="text-red-500">*</span></label>
                    <div class="relative">
                        <User class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <Field name="fullName" type="text" :placeholder="t('createAccount.enterFullName')"
                            class="app-control w-full pl-10" />
                    </div>
                    <ErrorMessage name="fullName" class="text-xs text-red-500 font-semibold mt-1 block" />
                </div>

                <!-- Số điện thoại (phoneNumber) -->
                <div class="space-y-1.5">
                    <label class="app-label block">{{ t('common.phoneNumber') }} <span class="text-red-500">*</span></label>
                    <div class="relative">
                        <Phone class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <Field name="phoneNumber" type="text" :placeholder="t('common.enterPhoneNumber')"
                            class="app-control w-full pl-10" />
                    </div>
                    <ErrorMessage name="phoneNumber"
                        class="text-xs text-red-500 font-semibold mt-1 block" />
                </div>

                <!-- Vai trò & Quyền hạn (Roles selection) -->
                <div class="space-y-2 pt-2 border-t border-amber-100/50">
                    <label
                        class="app-label block flex items-center gap-1.5">
                        <Shield class="w-4 h-4 text-amber-600" />
                        {{ t('updateAccount.assignAccountRoles') }}
                    </label>

                    <div v-if="isLoadingRoles" class="py-4 text-center">
                        <span
                            class="inline-block w-6 h-6 border-2 border-amber-600 border-t-transparent rounded-full animate-spin"></span>
                    </div>
                    <div v-else class="grid grid-cols-1 gap-2">
                        <div v-for="role in allRoles" :key="role.name" @click="toggleRole(role.name)"
                            :class="[
                                'p-3 rounded-2xl border text-left cursor-pointer transition-all flex items-start justify-between gap-3 group/item',
                                selectedRoleNames.includes(role.name)
                                    ? 'bg-amber-50/50 border-amber-500/50 ring-1 ring-amber-500/10'
                                    : 'bg-white border-amber-100 hover:border-amber-300 hover:bg-amber-50/10'
                            ]">
                            <div class="min-w-0">
                                <div class="flex items-center gap-2">
                                    <span
                                        class="font-bold text-slate-800 text-xs group-hover/item:text-amber-800 transition-colors uppercase">
                                        {{ role.name.replace('ROLE_', '') }}
                                    </span>
                                    <span :class="[
                                        'text-[8px] px-1.5 py-0.5 rounded font-black tracking-widest uppercase border',
                                        role.scopeType === ROLE_SCOPE_TYPE.SYSTEM
                                            ? 'bg-blue-50 text-blue-600 border-blue-100'
                                            : 'bg-orange-50 text-orange-600 border-orange-100'
                                    ]">
                                        {{ enumName(ROLE_SCOPE_TYPE, role.scopeType) }}
                                    </span>
                                </div>
                                <p class="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-normal">
                                    {{ role.description || t('createAccount.thisRoleHasNoDetailed') }}
                                </p>
                            </div>

                            <!-- Custom Checkbox -->
                            <div :class="[
                                'w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 transition-all duration-200 mt-0.5',
                                selectedRoleNames.includes(role.name)
                                    ? 'bg-amber-600 border-amber-600 text-white'
                                    : 'border-slate-300 bg-white'
                            ]">
                                <svg v-if="selectedRoleNames.includes(role.name)"
                                    class="w-3.5 h-3.5 stroke-[3]" fill="none" viewBox="0 0 24 24"
                                    stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round"
                                        d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Footer Actions -->
            <div class="mt-6 flex gap-3">
                <AppButton :icon="X" variant="secondary" class="flex-1" @click="handleClose">
                    {{ t('common.cancel2') }}
                </AppButton>
                <AppButton :icon="Save" type="submit" :loading="isSaving" class="flex-1">
                    {{ t('common.saveChanges') }}
                </AppButton>
            </div>
        </form>
    </AppModal>
</template>


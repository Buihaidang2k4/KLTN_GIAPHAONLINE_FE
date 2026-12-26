<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import { getApiErrorMessage } from '@/shared/utils/get-api-error-message'
import AppSegmented from '@/shared/ui/AppSegmented.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import { toTypedSchema } from '@vee-validate/zod'
import { ErrorMessage, Field, useForm } from 'vee-validate'
import { z } from 'zod'
import { X, User, Phone, Shield, Mail, Lock, Home, UserPlus, ShieldCheck, Users } from 'lucide-vue-next'
import { computed, watch, ref } from 'vue'
import { useRolesQuery } from '@/entities/user/api/useRoles'
import { useCreateAccountMutation } from '@/entities/user/api/useAccount'
import { notify } from '@/shared/utils/notify'
import { t } from '@/shared/i18n'
import { ROLE_SCOPE_TYPE, type RoleScopeType } from '@/shared/constants/type.constants'
import { enumName } from '@/shared/constants/type.constants'

const props = defineProps<{
    show: boolean
}>()

const emit = defineEmits<{
    close: []
    success: []
}>()

const accountScopeType = ref<RoleScopeType>(ROLE_SCOPE_TYPE.SYSTEM)

// Fetch roles dynamically filtered by active scope type
const { data: rolesData, isLoading: isLoadingRoles } = useRolesQuery('', accountScopeType, { page: 0, size: 100 })
const allRoles = computed(() => rolesData.value?.data?.items ?? [])

const selectedRoleName = ref<string>('')
const isSaving = ref(false)

const validationSchema = toTypedSchema(
    z.object({
        fullName: z.string().trim()
            .min(1, t('createAccount.fullNameIsRequired'))
            .min(2, t('createAccount.fullNameMustBe2'))
            .max(100, t('createAccount.fullNameMustBe2')),
        email: z.string().trim()
            .min(1, t('createAccount.emailIsRequired'))
            .email(t('createAccount.emailFormatIsInvalid')),
        phoneNumber: z.string().trim()
            .min(1, t('createAccount.phoneNumberIsRequired'))
            .regex(/^(0|\+84)[0-9]{9,10}$/, t('family.account.invalidPhone')),
        familyName: z.string().trim().optional(),
        password: z.string()
            .min(1, t('createAccount.passwordIsRequired'))
            .min(6, t('createAccount.passwordMustBeAtLeast'))
            .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/, t('createAccount.passwordMustIncludeUppercaseLowercase')),
        rePassword: z.string()
            .min(1, t('createAccount.pleaseReEnterThePassword'))
            .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/, t('createAccount.passwordMustIncludeUppercaseLowercase'))
    }).refine((data) => data.password === data.rePassword, {
        message: t('common.passwordsDoNotMatch'),
        path: ['rePassword']
    }).refine((data) => {
        // Require familyName only if Family scope is selected
        if (accountScopeType.value === ROLE_SCOPE_TYPE.FAMILY) {
            return !!data.familyName && data.familyName.trim().length > 0
        }
        return true;
    }, {
        message: t('createAccount.familyNameIsRequired'),
        path: ['familyName']
    })
)

const { resetForm, handleSubmit } = useForm({
    initialValues: {
        fullName: '',
        email: '',
        phoneNumber: '',
        familyName: '',
        password: '',
        rePassword: ''
    },
    validationSchema
})

// Auto-select first role in the active scope list when it changes
watch(
    () => allRoles.value,
    (roles) => {
        if (roles.length > 0) {
            const exists = roles.some(r => r.name === selectedRoleName.value)
            if (!exists) {
                selectedRoleName.value = roles[0]!.name
            }
        } else {
            selectedRoleName.value = ''
        }
    },
    { immediate: true }
)

watch(
    () => props.show,
    (show) => {
        if (show) {
            resetForm()
            accountScopeType.value = ROLE_SCOPE_TYPE.SYSTEM
            selectedRoleName.value = ''
        }
    }
)

const handleClose = () => {
    resetForm()
    emit('close')
}

const createAccountMutation = useCreateAccountMutation()

const onSubmit = handleSubmit(async (formValues) => {
    if (!selectedRoleName.value) {
        notify.error(t('notify.error'), t('createAccount.pleaseSelectOneRoleFor'))
        return
    }

    isSaving.value = true
    try {
        await createAccountMutation.mutateAsync({
            fullName: formValues.fullName,
            email: formValues.email,
            phoneNumber: formValues.phoneNumber,
            familyName: accountScopeType.value === ROLE_SCOPE_TYPE.FAMILY ? (formValues.familyName || '') : '',
            roleEnums: selectedRoleName.value,
            password: formValues.password,
            rePassword: formValues.rePassword
        })

        notify.success(t('notify.success'), t('createAccount.newAccountCreated'))
        emit('success')
        handleClose()
    } catch (err: any) {
        const errorMsg = getApiErrorMessage(err)
        notify.error(t('common.failed'), errorMsg)
    } finally {
        isSaving.value = false
    }
})

const selectRole = (roleName: string) => {
    selectedRoleName.value = roleName
}

const SCOPE_OPTIONS = [
    { value: ROLE_SCOPE_TYPE.SYSTEM, label: t('createAccount.system'), icon: ShieldCheck },
    { value: ROLE_SCOPE_TYPE.FAMILY, label: t('createAccount.family'), icon: Users },
]
</script>

<template>
    <AppModal
        :open="show"
        :title="t('createAccount.createANewAccount')"
        :subtitle="t('createAccount.chooseTheAccountTypeEnter')"
        :icon="User"
        @close="handleClose"
    >
        <!-- Ornaments -->

        <!-- Header -->

        <!-- Form Body -->
        <form @submit.prevent="onSubmit">
            <div class="space-y-4 px-1 pb-2">

                <!-- 1. Loại tài khoản (Account Scope) & Dòng họ -->
                <div class="p-4 bg-amber-50/40 border border-amber-100 rounded-3xl space-y-3">
                    <div>
                        <label class="app-label block mb-2">{{ t('createAccount.accountType') }} <span class="text-red-500">*</span></label>
                        <AppSegmented
                            v-model="accountScopeType"
                            :label="t('createAccount.accountType')"
                            :options="SCOPE_OPTIONS"
                        />
                    </div>

                    <!-- Tên dòng họ (familyName) - Chỉ hiển thị khi chọn loại Family -->
                    <Transition name="slide-down">
                        <div v-if="accountScopeType === ROLE_SCOPE_TYPE.FAMILY" class="space-y-1.5">
                            <label class="app-label block">{{ t('createAccount.familyNameToManage') }} <span class="text-red-500">*</span></label>
                            <div class="relative">
                                <Home class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <Field name="familyName" type="text" :placeholder="t('createAccount.enterTheFamilyName')"
                                    class="app-control w-full pl-10" />
                            </div>
                            <ErrorMessage name="familyName" class="text-xs text-red-500 font-semibold mt-1 block" />
                        </div>
                    </Transition>
                </div>

                <!-- 2. Thông tin cá nhân -->
                <div class="space-y-3">
                    <!-- Họ và tên (fullName) -->
                    <div class="space-y-1.5">
                        <label class="app-label block">{{ t('common.fullName') }} <span class="text-red-500">*</span></label>
                        <div class="relative">
                            <User class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <Field name="fullName" type="text" :placeholder="t('createAccount.enterFullName')"
                                class="app-control w-full pl-10" />
                        </div>
                        <ErrorMessage name="fullName" class="text-xs text-red-500 font-semibold mt-1 block" />
                    </div>

                    <!-- Email -->
                    <div class="space-y-1.5">
                        <label class="app-label block">{{ t('createAccount.emailAddress') }} <span class="text-red-500">*</span></label>
                        <div class="relative">
                            <Mail class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <Field name="email" type="email" placeholder="email@vi-du.com..."
                                class="app-control w-full pl-10" />
                        </div>
                        <ErrorMessage name="email" class="text-xs text-red-500 font-semibold mt-1 block" />
                    </div>

                    <!-- Số điện thoại (phoneNumber) -->
                    <div class="space-y-1.5">
                        <label class="app-label block">{{ t('common.phoneNumber') }} <span class="text-red-500">*</span></label>
                        <div class="relative">
                            <Phone class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <Field name="phoneNumber" type="text" :placeholder="t('common.enterPhoneNumber')"
                                class="app-control w-full pl-10" />
                        </div>
                        <ErrorMessage name="phoneNumber" class="text-xs text-red-500 font-semibold mt-1 block" />
                    </div>

                    <!-- Mật khẩu -->
                    <div class="grid grid-cols-2 gap-4">
                        <div class="space-y-1.5">
                            <label class="app-label block">{{ t('auth.login.password') }} <span class="text-red-500">*</span></label>
                            <div class="relative">
                                <Lock class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <Field name="password" type="password" placeholder="••••••••"
                                    class="app-control w-full pl-10" />
                            </div>
                            <ErrorMessage name="password" class="text-xs text-red-500 font-semibold mt-1 block" />
                        </div>

                        <div class="space-y-1.5">
                            <label class="app-label block">{{ t('common.confirmPassword') }} <span class="text-red-500">*</span></label>
                            <div class="relative">
                                <Lock class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <Field name="rePassword" type="password" placeholder="••••••••"
                                    class="app-control w-full pl-10" />
                            </div>
                            <ErrorMessage name="rePassword" class="text-xs text-red-500 font-semibold mt-1 block" />
                        </div>
                    </div>
                </div>

                <!-- 3. Chọn 1 vai trò (Single Role selection) - Được lọc động theo Scope đã chọn -->
                <div class="space-y-2 pt-2 border-t border-amber-100/50">
                    <label class="app-label block flex items-center gap-1.5">
                        <Shield class="w-4 h-4 text-amber-600" />
                        {{ t('createAccount.selectExactlyOneRole') }} <span class="text-red-500">*</span>
                    </label>

                    <div v-if="isLoadingRoles" class="py-4 text-center">
                        <span class="inline-block w-6 h-6 border-2 border-amber-600 border-t-transparent rounded-full animate-spin"></span>
                    </div>
                    <div v-else-if="allRoles.length === 0" class="py-4 text-center text-xs text-slate-400 italic">
                        {{ t('createAccount.noRoleMatchesThisScope') }}
                    </div>
                    <div v-else class="grid grid-cols-1 gap-2">
                        <div v-for="role in allRoles" :key="role.name"
                            @click="selectRole(role.name)"
                            :class="[
                                'p-3 rounded-2xl border text-left cursor-pointer transition-all flex items-start justify-between gap-3 group/item',
                                selectedRoleName === role.name
                                    ? 'bg-amber-50/50 border-amber-500/50 ring-1 ring-amber-500/10'
                                    : 'bg-white border-amber-100 hover:border-amber-300 hover:bg-amber-50/10'
                            ]">
                            <div class="min-w-0">
                                <div class="flex items-center gap-2">
                                    <span class="font-bold text-slate-800 text-xs group-hover/item:text-amber-800 transition-colors uppercase">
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
                                <p class="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-normal">{{ role.description || t('createAccount.thisRoleHasNoDetailed') }}</p>
                            </div>

                            <!-- Radio Circle Indicator -->
                            <div :class="[
                                'w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 transition-all duration-200 mt-0.5',
                                selectedRoleName === role.name
                                    ? 'border-amber-600 bg-white'
                                    : 'border-slate-300 bg-white'
                            ]">
                                <div v-if="selectedRoleName === role.name" class="w-2.5 h-2.5 rounded-full bg-amber-600"></div>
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
                <AppButton :icon="UserPlus" type="submit" :loading="isSaving" class="flex-1">
                    {{ t('createAccount.createAccount') }}
                </AppButton>
            </div>
        </form>
    </AppModal>
</template>

<style scoped>

.slide-down-enter-active,
.slide-down-leave-active {
    transition: all 0.25s ease-out;
}

.slide-down-enter-from,
.slide-down-leave-to {
    opacity: 0;
    transform: translateY(-10px);
}
</style>

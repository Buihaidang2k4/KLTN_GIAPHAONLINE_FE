<script setup lang="ts">
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import { computed, reactive, ref, watch } from "vue"
import { AlarmClockCheck, Camera, KeyRound, Mail, Save, Shield, User, UserCog } from 'lucide-vue-next'
import { useChangeAvatarMutation, useChangePasswordMutation, useMyInfoQuery, useUpdateAccountMutation } from "@/entities/user/api/useAccount"
import { useAccount } from "@/entities/user/model/useAccount"
import { notify } from "@/shared/utils/notify"
import { t } from '@/shared/i18n'
import { enumName } from '@/shared/constants/type.constants'
import { ACCOUNT_STATUS } from '@/shared/constants/type.constants'


type PasswordErrors = {
    oldPassword?: string
    newPassword?: string
    confirmPassword?: string
}

type PasswordForm = {
    oldPassword: string
    newPassword: string
    confirmPassword: string
}

const passwordForm = reactive<PasswordForm>({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
})

const profileForm = reactive({
    fullName: "",
    email: "",
    phoneNumber: "",
})

const changeAvatarMutation = useChangeAvatarMutation()
const changePasswordMutation = useChangePasswordMutation()
const updateAccountMutation = useUpdateAccountMutation();

const myInfo = useMyInfoQuery()

const accountId = computed(() => myInfo?.data?.value?.data?.accountId ?? null)
const { account } = useAccount(accountId)

watch(account, (val) => {
    if (!val) return

    profileForm.fullName = val.fullName ?? ""
    profileForm.phoneNumber = val.phoneNumber ?? ""
    profileForm.email = val.email ?? ""
}, { immediate: true })

const selectedAvatar = ref<File | null>(null)
const previewAvatar = ref("")

const errors = reactive<PasswordErrors>({
    oldPassword: "",
    newPassword: "",
    confirmPassword: ""
})

const touched = reactive({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false
})

function onSelectAvatar(event: Event) {
    const target = event.target as HTMLInputElement
    const file = target.files?.[0]

    if (!file) return

    selectedAvatar.value = file
    previewAvatar.value = URL.createObjectURL(file)
}

const phoneRegex = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/
function handleUpdateProfile() {
    if (profileForm.phoneNumber && !phoneRegex.test(profileForm.phoneNumber)) {
        notify.error(t('notify.error'), t('family.account.invalidPhone'))
        return
    }

    updateAccountMutation.mutate({
        accountId: accountId.value as number,
        data: profileForm
    })
}

function handleChangeAvatar() {
    if (!selectedAvatar.value || !accountId.value) {
        notify.error(t('notify.error'), t('family.account.avatarRequired'))
        return
    }

    changeAvatarMutation.mutate({
        accountId: accountId.value,
        file: selectedAvatar.value
    }, {
        onSuccess: () => {
            selectedAvatar.value = null
            previewAvatar.value = ""
        }
    })
}

const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/

/** Kiểm tra một trường của form đổi mật khẩu. */
function validateField(field: keyof PasswordForm) {
    if (field === "oldPassword") {
        if (!passwordForm.oldPassword) {
            errors.oldPassword = t('familyAccounts.currentPasswordIsRequired')
        } else {
            errors.oldPassword = ""
        }
    }

    if (field === "newPassword") {
        if (!passwordForm.newPassword) {
            errors.newPassword = t('familyAccounts.newPasswordIsRequired')
        } else if (passwordForm.newPassword.length < 8) {
            errors.newPassword = t('registerForInvitation.passwordMustBeAtLeast')
        } else if (!passwordRegex.test(passwordForm.newPassword)) {
            errors.newPassword = t('createAccount.passwordMustIncludeUppercaseLowercase')
        } else {
            errors.newPassword = ""
        }
    }

    if (field === "confirmPassword") {
        if (!passwordForm.confirmPassword) {
            errors.confirmPassword = t('registerForInvitation.passwordConfirmationIsRequired')
        } else if (!passwordRegex.test(passwordForm.confirmPassword)) {
            errors.confirmPassword = t('createAccount.passwordMustIncludeUppercaseLowercase')
        } else if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            errors.confirmPassword = t('common.passwordsDoNotMatch')
        } else {
            errors.confirmPassword = ""
        }
    }
}

function handleInput(field: keyof PasswordForm) {
    if (touched[field]) {
        validateField(field)
    }
}

function handleBlur(field: keyof PasswordForm) {
    touched[field] = true
    validateField(field)
}

function validateAllFields() {
    touched.oldPassword = true
    touched.newPassword = true
    touched.confirmPassword = true

    validateField("oldPassword")
    validateField("newPassword")
    validateField("confirmPassword")
}

watch(() => passwordForm.newPassword, () => {
    if (touched.confirmPassword) {
        validateField("confirmPassword")
    }
})

function handleChangePassword() {
    validateAllFields()

    if (errors.oldPassword || errors.newPassword || errors.confirmPassword) {
        return
    }

    changePasswordMutation.mutate({
        accountId: accountId.value as number,
        data: passwordForm
    }, {
        onSuccess: () => {
            passwordForm.confirmPassword = ''
            passwordForm.newPassword = ''
            passwordForm.oldPassword = ''

            touched.confirmPassword = false
            touched.newPassword = false
            touched.oldPassword = false
        }
    })
}
</script>
<template>
    <div class="min-h-screen bg-surface">
        <div class="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
            <PageHeader
                :title="t('family.navGroups.account')"
                :description="t('familyAccounts.manageYourPersonalInformationAvatar')"
                :icon="UserCog"
                class="mb-6"
            />

            <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div class="space-y-6 lg:col-span-1">
                    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 class="text-lg font-semibold text-slate-800">{{ t('familyAccounts.avatar') }}</h2>
                        <p class="mt-1 text-sm text-slate-500">
                            {{ t('familyAccounts.updateYourAccountAvatar') }}
                        </p>

                        <div class="mt-5 flex flex-col items-center">
                            <div
                                class="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-linear-to-r from-orange-400 to-amber-500 text-3xl font-bold text-white">
                                <img v-if="previewAvatar || account?.avatarUrl"
                                    :src="previewAvatar || account?.avatarUrl || undefined" alt="avatar"
                                    class="h-full w-full object-cover" />
                                <span v-else>
                                    {{ account?.fullName?.charAt(0).toUpperCase() ?? 'U' }}
                                </span>
                            </div>

                            <label
                                class="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                                <Camera :size="16" />
                                {{ t('familyAccounts.chooseANewPhoto') }}
                                <input type="file" accept="image/*" class="hidden" @change="onSelectAvatar" />
                            </label>

                            <AppButton :icon="Save" class="mt-3" @click="handleChangeAvatar">
                                {{ t('familyAccounts.saveAvatar') }}
                            </AppButton>
                        </div>
                    </div>

                    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 class="text-lg font-semibold text-slate-800">{{ t('familyAccounts.accountSummary') }}</h2>

                        <div class="mt-4 space-y-4 text-sm">
                            <div class="flex items-start gap-3">
                                <User :size="18" class="mt-0.5 text-slate-400" />
                                <div class="min-w-0 break-words">
                                    <p class="text-slate-500">{{ t('common.fullName') }}</p>
                                    <p class="font-medium text-slate-800">{{ account?.fullName }}</p>
                                </div>
                            </div>

                            <div class="flex items-start gap-3">
                                <Mail :size="18" class="mt-0.5 text-slate-400" />
                                <div class="min-w-0 break-words">
                                    <p class="text-slate-500">Email</p>
                                    <p class="font-medium text-slate-800">{{ account?.email }}</p>
                                </div>
                            </div>

                            <div class="flex items-start gap-3">
                                <Shield :size="18" class="mt-0.5 text-slate-400" />
                                <div class="min-w-0 break-words">
                                    <p class="text-slate-500">{{ t('common.role') }}</p>
                                    <p class="font-medium text-slate-800">{{ account?.roles[0]?.name }}</p>
                                </div>
                            </div>

                            <div class="flex items-start gap-3">
                                <AlarmClockCheck :size="18" class="mt-0.5 text-slate-400" />
                                <div class="min-w-0 break-words">
                                    <p class="text-slate-500">{{ t('common.status2') }}</p>
                                    <p class="font-medium text-slate-800">{{ enumName(ACCOUNT_STATUS, account?.accountStatus) }}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="space-y-6 lg:col-span-2">
                    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 class="text-lg font-semibold text-slate-800">{{ t('familyAccounts.accountInformation') }}</h2>
                        <p class="mt-1 text-sm text-slate-500">
                            {{ t('familyAccounts.updateYourBasicInformation') }}
                        </p>

                        <div class="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div class="md:col-span-2">
                                <label class="mb-2 block text-sm font-medium text-slate-700">{{ t('common.fullName') }}</label>
                                <input v-model="profileForm.fullName" type="text"
                                    class="app-control w-full"
                                    :placeholder="t('register.enterFullName')" />
                            </div>

                            <div class="md:col-span-2">
                                <label class="mb-2 block text-sm font-medium text-slate-700">{{ t('common.phoneNumber') }}</label>
                                <input v-model="profileForm.phoneNumber" type="text"
                                    class="app-control w-full"
                                    :placeholder="t('register.enterFullName')" />
                            </div>

                            <div class="md:col-span-2">
                                <label class="mb-2 block text-sm font-medium text-slate-700">Email</label>
                                <input v-model="profileForm.email" type="email" disabled
                                    class="app-control w-full" />
                            </div>
                        </div>

                        <div class="mt-5 flex justify-end">
                            <AppButton :icon="Save" @click="handleUpdateProfile">
                                {{ t('common.saveChanges') }}
                            </AppButton>
                        </div>
                    </div>

                    <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 class="text-lg font-semibold text-slate-800">{{ t('familyAccounts.changePassword') }}</h2>
                        <p class="mt-1 text-sm text-slate-500">
                            {{ t('familyAccounts.toKeepYourAccountSafe') }}
                        </p>

                        <div class="mt-5 grid grid-cols-1 gap-4">
                            <div>
                                <label class="mb-2 block text-sm font-medium text-slate-700">{{ t('familyAccounts.currentPassword') }}</label>
                                <input v-model="passwordForm.oldPassword" type="text"
                                    class="app-control" :class="{ 'app-control--error': touched.oldPassword && errors.oldPassword }"
                                    :placeholder="t('familyAccounts.enterCurrentPassword')" @input="handleInput('oldPassword')"
                                    @blur="handleBlur('oldPassword')" />
                                <p v-if="touched.oldPassword && errors.oldPassword" class="mt-1 text-sm text-red-500">
                                    {{ errors.oldPassword }}
                                </p>
                            </div>

                            <div>
                                <label class="mb-2 block text-sm font-medium text-slate-700">{{ t('resetPassword.newPassword') }}</label>
                                <input v-model="passwordForm.newPassword" type="text"
                                    class="app-control" :class="{ 'app-control--error': touched.newPassword && errors.newPassword }" :placeholder="t('resetPassword.enterNewPassword')"
                                    @input="handleInput('newPassword')" @blur="handleBlur('newPassword')" />
                                <p v-if="touched.newPassword && errors.newPassword" class="mt-1 text-sm text-red-500">
                                    {{ errors.newPassword }}
                                </p>
                            </div>

                            <div>
                                <label class="mb-2 block text-sm font-medium text-slate-700">{{ t('resetPassword.confirmNewPassword') }}</label>
                                <input v-model="passwordForm.confirmPassword" type="text"
                                    class="app-control" :class="{ 'app-control--error': touched.confirmPassword && errors.confirmPassword }"
                                    :placeholder="t('resetPassword.reEnterNewPassword')" @input="handleInput('confirmPassword')"
                                    @blur="handleBlur('confirmPassword')" />
                                <p v-if="touched.confirmPassword && errors.confirmPassword"
                                    class="mt-1 text-sm text-red-500">
                                    {{ errors.confirmPassword }}
                                </p>
                            </div>
                        </div>

                        <div class="mt-5 flex justify-end">
                            <AppButton :icon="KeyRound" @click="handleChangePassword">
                                {{ t('familyAccounts.changePassword') }}
                            </AppButton>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
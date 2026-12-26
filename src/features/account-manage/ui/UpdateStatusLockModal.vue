<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import type { AccountRes, ChangeStatusLockReq } from '@/shared/types/account/account.types'
import { toTypedSchema } from '@vee-validate/zod'
import { ErrorMessage, Field, useForm } from 'vee-validate'
import { z } from 'zod'
import { X, Lock, Unlock, ShieldAlert, Save } from 'lucide-vue-next'
import { computed, watch } from 'vue'
import { t } from '@/shared/i18n'
import { ACCOUNT_STATUS } from '@/shared/constants/type.constants'

const props = defineProps<{
    show: boolean
    account: AccountRes | null
    isLoading?: boolean
}>()

const emit = defineEmits<{
    update: [data: ChangeStatusLockReq]
    close: []
}>()

const statusOptions = [
    { value: ACCOUNT_STATUS.ACTIVE, label: t('updateStatusLock.activeActive') },
    { value: ACCOUNT_STATUS.LOCKED, label: t('updateStatusLock.lockedLocked') },
    // { value: ACCOUNT_STATUS.PENDING, label: 'Chờ kích hoạt (PENDING)' },
    // { value: ACCOUNT_STATUS.DELETED, label: 'Đã xóa (DELETED)' }
]

const validationSchema = toTypedSchema(
    z.object({
        accountStatus: z.nativeEnum(ACCOUNT_STATUS),
        lockReason: z.string().trim().nullable().optional()
    }).refine((data) => {
        if (data.accountStatus === ACCOUNT_STATUS.LOCKED) {
            return !!data.lockReason && data.lockReason.trim().length > 0;
        }
        return true;
    }, {
        message: t('updateStatusLock.pleaseEnterTheReasonFor'),
        path: ['lockReason']
    })
)

const { resetForm, handleSubmit, setFieldValue, values } = useForm({
    initialValues: {
        accountStatus: ACCOUNT_STATUS.ACTIVE,
        lockReason: ''
    },
    validationSchema
})

watch(
    [() => props.account, () => props.show],
    ([acc, show]) => {
        if (show && acc) {
            resetForm({
                values: {
                    accountStatus: acc.accountStatus || ACCOUNT_STATUS.ACTIVE,
                    lockReason: acc.lockReason || ''
                }
            })
        }
    },
    { immediate: true }
)

const isLockStatus = computed(() => values.accountStatus === ACCOUNT_STATUS.LOCKED)

// Watch status change to clear lock reason if not LOCKED
watch(
    () => values.accountStatus,
    (status) => {
        if (status !== ACCOUNT_STATUS.LOCKED) {
            setFieldValue('lockReason', '')
        }
    }
)

const handleClose = () => {
    resetForm()
    emit('close')
}

const onSubmit = handleSubmit((formValues) => {
    emit('update', {
        accountStatus: formValues.accountStatus,
        lockReason: formValues.accountStatus === ACCOUNT_STATUS.LOCKED ? (formValues.lockReason ?? null) : null
    })
})
</script>

<template>
    <AppModal
        :open="show"
        :title="t('updateStatusLock.updateLockStatus')"
        :subtitle="account ? t('updateStatusLock.changeTheAccountStatusOf', { fullName: account.fullName, email: account.email }) : undefined"
        :icon="isLockStatus ? Lock : Unlock"
        size="sm"
        @close="handleClose"
    >
        <!-- Ornaments -->

        <!-- Header -->

        <!-- Form Body -->
        <form @submit.prevent="onSubmit">
            <div class="space-y-4">
                <!-- Select Trạng thái -->
                <div class="space-y-1.5">
                    <label class="app-label block">{{ t('updateStatusLock.accountStatus') }}</label>
                    <Field name="accountStatus" as="select"
                        class="w-full px-4 py-3 border border-amber-100 rounded-2xl bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all cursor-pointer">
                        <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                            {{ opt.label }}
                        </option>
                    </Field>
                    <ErrorMessage name="accountStatus" class="text-xs text-red-500 font-medium mt-1 block" />
                </div>

                <!-- Textarea Lý do khóa (Chỉ hiển thị khi chọn LOCK) -->
                <Transition name="slide">
                    <div v-if="isLockStatus" class="space-y-1.5">
                        <label class="app-label block flex items-center gap-1.5">
                            <ShieldAlert class="w-4 h-4 text-red-500" />
                            {{ t('updateStatusLock.lockReason') }} <span class="text-red-500">*</span>
                        </label>
                        <Field name="lockReason" as="textarea" rows="3"
                            :placeholder="t('updateStatusLock.enterASpecificReasonFor')"
                            class="app-control w-full resize-none" />
                        <ErrorMessage name="lockReason" class="text-xs text-red-500 font-bold mt-1 block" />
                    </div>
                </Transition>
            </div>

            <!-- Footer Actions -->
            <div class="mt-6 flex gap-3">
                <AppButton :icon="X" variant="secondary" class="flex-1" @click="handleClose">
                    {{ t('common.cancel2') }}
                </AppButton>
                <AppButton :icon="Save" :variant="isLockStatus ? 'danger' : 'primary'" type="submit" :loading="isLoading">
                    {{ t('common.update') }}
                </AppButton>
            </div>
        </form>
    </AppModal>
</template>

<style scoped>

.slide-enter-active,
.slide-leave-active {
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-enter-from,
.slide-leave-to {
    opacity: 0;
    transform: translateY(-8px);
}
</style>

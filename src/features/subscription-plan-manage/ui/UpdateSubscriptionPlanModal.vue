<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppSwitch from '@/shared/ui/AppSwitch.vue'
import { ACTIVE, toActiveFlag } from '@/shared/types/active-flag'
import AppButton from '@/shared/ui/AppButton.vue'
import { watch } from 'vue'
import type { SubscriptionPlanReq, SubscriptionPlanRes } from '@/shared/types/family/subscription.types'
import { toTypedSchema } from '@vee-validate/zod'
import { ErrorMessage, Field, useForm } from 'vee-validate'
import { z } from 'zod'
import { Settings, Edit2, ArrowLeft, Save } from 'lucide-vue-next'
import { t } from '@/shared/i18n'

const props = defineProps<{
    show: boolean
    plan: SubscriptionPlanRes | null
    isLoading?: boolean
}>()

const emit = defineEmits<{
    update: [data: { planId: number; data: SubscriptionPlanReq }]
    close: []
}>()

const validationSchema = toTypedSchema(
    z.object({
        namePlan: z.string().trim().min(1, t('createSubscriptionPlan.planNameIsRequired')),
        code: z.string().trim().min(1, t('createSubscriptionPlan.planCodeIsRequired')).max(50, t('createSubscriptionPlan.planCodeMustNotExceed')).regex(/^[A-Z0-9_]+$/, t('createSubscriptionPlan.planCodeMayOnlyContain')),
        description: z.string().trim().max(500, t('createSubscriptionPlan.descriptionMustNotExceed500')).optional().or(z.literal('')),
        price: z.number({ message: t('createSubscriptionPlan.priceIsRequired') }).min(0, t('createSubscriptionPlan.priceMustNotBeNegative')),
        currency: z.string().trim().min(1, t('createSubscriptionPlan.currencyIsRequired')).min(3, t('createSubscriptionPlan.currencyMustBe3Characters')).max(3, t('createSubscriptionPlan.currencyMustBe3Characters')),
        maxPerson: z.number({ message: t('createSubscriptionPlan.maximumMembersIsRequired') }).min(1, t('createSubscriptionPlan.maximumMembersMustBeGreater')),
        maxAdmin: z.number({ message: t('createSubscriptionPlan.maximumAdministratorsIsRequired') }).min(1, t('createSubscriptionPlan.maximumAdministratorsMustBeGreater')),
        maxStorageMb: z.number({ message: t('createSubscriptionPlan.maximumStorageIsRequired') }).min(0, t('createSubscriptionPlan.storageMustNotBeNegative')),
        durationMonth: z.number({ message: t('createSubscriptionPlan.planDurationIsRequired') }).min(0, t('createSubscriptionPlan.durationMustNotBeNegative')),
        isActive: z.boolean().optional()
    })
)

const { resetForm, handleSubmit, meta, setFieldValue, values } = useForm({
    initialValues: {
        namePlan: '',
        code: '',
        description: '',
        price: 0,
        currency: 'VND',
        maxPerson: 50,
        maxAdmin: 2,
        maxStorageMb: 500,
        durationMonth: 1,
        isActive: true
    },
    validationSchema
})

// Watch plan prop to update form values reactively
watch(
    () => props.plan,
    (newPlan) => {
        if (newPlan) {
            resetForm({
                values: {
                    namePlan: newPlan.namePlan,
                    code: newPlan.code,
                    description: newPlan.description || '',
                    price: newPlan.price,
                    currency: newPlan.currency || 'VND',
                    maxPerson: newPlan.maxPerson,
                    maxAdmin: newPlan.maxAdmin,
                    maxStorageMb: newPlan.maxStorageMb,
                    durationMonth: newPlan.durationMonth,
                    isActive: newPlan.isActive === ACTIVE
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
    if (!props.plan) return
    emit('update', {
        planId: props.plan.subscriptionPlanId,
        data: {
            namePlan: values.namePlan,
            code: values.code,
            description: values.description,
            price: values.price,
            currency: values.currency,
            maxPerson: values.maxPerson,
            maxAdmin: values.maxAdmin,
            maxStorageMb: values.maxStorageMb,
            durationMonth: values.durationMonth,
            isActive: toActiveFlag(values.isActive ?? true)
        }
    })
})
</script>

<template>
    <AppModal
        :open="show"
        :title="t('updateSubscriptionPlan.updateServicePlan')"
        :subtitle="t('updateSubscriptionPlan.updateThePriceLimitsOr')"
        :icon="Edit2"
        @close="handleClose"
    >
        <!-- Subtle Ornaments -->

        <!-- Header Section -->

        <!-- Form Body -->
        <form class="space-y-4" @submit.prevent="onSubmit">
            <div class="space-y-4">
                <!-- Basic Info Section -->
                <div class="p-4 bg-white/60 rounded-2xl border border-brand-soft/50 space-y-4">
                    <h3 class="text-[10px] font-bold text-brand uppercase tracking-widest flex items-center gap-1.5">
                        <Settings :size="12" /> {{ t('common.basicInformation') }}
                    </h3>

                    <div class="grid grid-cols-2 gap-4">
                        <div class="col-span-2 space-y-1.5">
                            <label class="app-label flex items-center gap-2">
                                {{ t('createSubscriptionPlan.planName') }} <span class="text-red-400">*</span>
                            </label>
                            <Field name="namePlan" type="text" :placeholder="t('createSubscriptionPlan.exampleBasicPlan')" validate-on-blur
                                class="app-control w-full" />
                            <ErrorMessage name="namePlan" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                        </div>

                        <div class="col-span-2 space-y-1.5">
                            <label class="app-label flex items-center gap-2">
                                {{ t('createSubscriptionPlan.planCode') }} <span class="text-red-400">*</span>
                            </label>
                            <Field name="code" type="text" :placeholder="t('createSubscriptionPlan.exampleBasicPremium')" validate-on-blur
                                class="app-control w-full font-mono uppercase" />
                            <ErrorMessage name="code" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                        </div>

                        <div class="space-y-1.5">
                            <label class="app-label flex items-center gap-2">
                                {{ t('createSubscriptionPlan.priceVnd') }} <span class="text-red-400">*</span>
                            </label>
                            <Field name="price" type="number" validate-on-blur
                                class="app-control w-full" />
                            <ErrorMessage name="price" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                        </div>

                        <div class="space-y-1.5">
                            <label class="app-label flex items-center gap-2">
                                {{ t('createSubscriptionPlan.cycleMonths') }} <span class="text-red-400">*</span>
                            </label>
                            <Field name="durationMonth" type="number" validate-on-blur
                                class="app-control w-full" />
                            <ErrorMessage name="durationMonth" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                        </div>

                        <div class="col-span-2 space-y-1.5">
                            <label class="app-label flex items-center gap-2">
                                {{ t('common.detailedDescription') }}
                            </label>
                            <Field as="textarea" name="description" rows="2" validate-on-blur
                                :placeholder="t('createSubscriptionPlan.describeTheBenefitsOfThis')"
                                class="app-control w-full resize-none" />
                            <ErrorMessage name="description" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                        </div>
                    </div>
                </div>

                <!-- Limits Configuration Section -->
                <div class="p-4 bg-white/60 rounded-2xl border border-brand-soft/50 space-y-4">
                    <h3 class="text-[10px] font-bold text-brand uppercase tracking-widest flex items-center gap-1.5">
                        <Settings :size="12" /> {{ t('createSubscriptionPlan.limits') }}
                    </h3>

                    <div class="grid grid-cols-2 gap-4">
                        <div class="space-y-1.5">
                            <label class="app-label flex items-center gap-2">
                                {{ t('createSubscriptionPlan.maximumMembers') }} <span class="text-red-400">*</span>
                            </label>
                            <Field name="maxPerson" type="number" validate-on-blur
                                class="app-control w-full" />
                            <ErrorMessage name="maxPerson" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                        </div>

                        <div class="space-y-1.5">
                            <label class="app-label flex items-center gap-2">
                                {{ t('createSubscriptionPlan.maximumAdmins') }} <span class="text-red-400">*</span>
                            </label>
                            <Field name="maxAdmin" type="number" validate-on-blur
                                class="app-control w-full" />
                            <ErrorMessage name="maxAdmin" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                        </div>

                        <div class="col-span-2 space-y-1.5">
                            <label class="app-label flex items-center gap-2">
                                {{ t('createSubscriptionPlan.storageMb') }} <span class="text-red-400">*</span>
                            </label>
                            <Field name="maxStorageMb" type="number" validate-on-blur
                                class="app-control w-full" />
                            <ErrorMessage name="maxStorageMb" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                        </div>
                    </div>
                </div>

                <!-- Active State Switch -->
                <div class="flex items-center justify-between p-4 bg-white/60 rounded-2xl border border-brand-soft/50">
                    <span class="text-xs font-bold text-slate-700 uppercase tracking-wider">{{ t('updateSubscriptionPlan.activateServicePlan') }}</span>
                    <AppSwitch
                        :model-value="values.isActive ?? true"
                        :label="t('updateSubscriptionPlan.activeStatus')"
                        @update:model-value="setFieldValue('isActive', $event)"
                    />
                </div>
            </div>

            <!-- Action Buttons -->
            <div class="sticky -bottom-5 -mx-5 -mb-5 flex items-center justify-end gap-3 border-t border-line bg-white px-5 py-4 sm:-mx-6 sm:px-6">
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


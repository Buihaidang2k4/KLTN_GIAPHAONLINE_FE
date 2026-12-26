<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import { ceremonyTypeOptions } from '@/entities/ceremony/model/ceremony-types'
import AppButton from '@/shared/ui/AppButton.vue'
import type { CeremonyReq, CeremonyRes, CeremonyUpdateReq } from '@/shared/types/family/ceremony.types'
import { toTypedSchema } from '@vee-validate/zod'
import { ErrorMessage, Field, useForm } from 'vee-validate'
import { computed, watch } from 'vue'
import { z } from 'zod'
import { formatDate } from '@/shared/utils/format-date'
import { Scroll, History, BookmarkCheck, ArrowLeft, Save } from 'lucide-vue-next'
import { t } from '@/shared/i18n'

const props = defineProps<{
    show: boolean
    mode: 'create' | 'update'
    ceremony?: CeremonyRes | null
    familyId?: number | null
    isLoading?: boolean
}>()

const emit = defineEmits<{
    create: [data: CeremonyReq]
    update: [data: CeremonyUpdateReq]
    close: []
}>()

const ceremonyTypes = ceremonyTypeOptions()

const initialValues = computed(() => ({
    ceremonyType: props.ceremony?.ceremonyType ?? '',
    ceremonyName: props.ceremony?.ceremonyName ?? '',
    description: props.ceremony?.description ?? ''
}))

const validationSchema = toTypedSchema(
    z.object({
        ceremonyType: z
            .string()
            .trim()
            .min(1, t('createOrUpdateCeremony.pleaseSelectACeremonyType'))
            .max(100, t('createOrUpdateCeremony.ceremonyTypeMustNotExceed')),
        ceremonyName: z
            .string()
            .trim()
            .min(1, t('createOrUpdateCeremony.pleaseEnterTheCeremonyName'))
            .max(255, t('createOrUpdateCeremony.ceremonyNameMustNotExceed')),
        description: z
            .string()
            .trim()
            .min(1, t('createOrUpdateAlbum.pleaseEnterADescription'))
            .max(2000, t('createOrUpdateAlbum.descriptionMustNotExceed2000'))
    })
)

const { resetForm, handleSubmit, meta } = useForm({
    initialValues: initialValues.value,
    validationSchema
})

watch(
    () => props.ceremony,
    (val) => {
        resetForm({
            values: {
                ceremonyType: val?.ceremonyType ?? '',
                ceremonyName: val?.ceremonyName ?? '',
                description: val?.description ?? ''
            }
        })
    },
    { immediate: true }
)

const handleClose = () => {
    emit('close')
}

const titleText = computed(() =>
    props.mode === 'create' ? t('createOrUpdateCeremony.addCustomOrCeremony') : t('createOrUpdateCeremony.updateCustomOrCeremony')
)

const onSubmit = handleSubmit((values) => {
    if (props.mode === 'create') {
        emit('create', {
            ceremonyType: values.ceremonyType,
            ceremonyName: values.ceremonyName,
            description: values.description
        })
        handleClose()
        return
    }

    emit('update', {
        ceremonyType: values.ceremonyType,
        ceremonyName: values.ceremonyName,
        description: values.description
    })
})
</script>

<template>
    <AppModal
        :open="show"
        :title="titleText"
        :subtitle="t('createOrUpdateCeremony.fillInTheDetailsTo')"
        :icon="Scroll"
        @close="handleClose"
    >
        <!-- Subtle Ornaments -->

        <!-- Header Section -->

        <!-- Form Body -->
        <form :key="mode + (ceremony?.ceremonyId ?? 'new')"
            @submit.prevent="onSubmit">

            <div class="space-y-5">
                <!-- Vertical Stack for focus -->
                <div class="space-y-4">
                    <!-- Loại nghi lễ -->
                    <div class="space-y-1.5">
                        <label
                            class="app-label flex items-center gap-2">
                            <BookmarkCheck :size="14" class="text-amber-600/70" />
                            {{ t('createOrUpdateCeremony.ceremonyType') }} <span class="text-red-400">*</span>
                        </label>
                        <Field as="select" name="ceremonyType" validate-on-blur
                            class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-500/5 transition-all appearance-none cursor-pointer shadow-sm">
                            <option value="">{{ t('createOrUpdateCeremony.selectACeremonyType') }}</option>
                            <option v-for="item in ceremonyTypes" :key="item.value" :value="item.value">
                                {{ item.label }}
                            </option>
                        </Field>
                        <ErrorMessage name="ceremonyType"
                            class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                    </div>

                    <!-- Tên nghi lễ -->
                    <div class="space-y-1.5">
                        <label
                            class="app-label flex items-center gap-2">
                            {{ t('createOrUpdateCeremony.ceremonyName') }} <span class="text-red-400">*</span>
                        </label>
                        <Field name="ceremonyName" type="text" :placeholder="t('createOrUpdateCeremony.exampleLongevityCelebration')"
                            validate-on-blur
                            class="app-control w-full" />
                        <ErrorMessage name="ceremonyName"
                            class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                    </div>

                    <!-- Mô tả -->
                    <div class="space-y-1.5">
                        <label
                            class="app-label flex items-center gap-2">
                            {{ t('common.detailedDescription') }} <span class="text-red-400">*</span>
                        </label>
                        <Field as="textarea" name="description" rows="4" validate-on-blur
                            :placeholder="t('createOrUpdateCeremony.meaningAndStepsToFollow')"
                            class="app-control w-full resize-none" />
                        <ErrorMessage name="description"
                            class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                    </div>
                </div>

                <!-- Audit Info -->
                <div v-if="ceremony"
                    class="flex items-center justify-between p-3 bg-amber-50/40 rounded-xl border border-amber-100/30">
                    <div class="flex items-center gap-2.5">
                        <div class="p-1.5 bg-white rounded-lg shadow-sm">
                            <History :size="14" class="text-amber-600" />
                        </div>
                        <div class="flex flex-col">
                            <span class="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">{{ t('createOrUpdateCeremony.updatedAt') }}</span>
                            <span
                                class="text-[10px] font-bold text-slate-600">{{ formatDate(ceremony.updatedAt || ceremony.createdAt) }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Action Buttons -->
            <div class="mt-8 flex items-center justify-center gap-3">
                <AppButton :icon="ArrowLeft" variant="secondary" class="flex-1" @click="handleClose">
                    {{ t('common.back') }}
                </AppButton>

                <AppButton :icon="Save" type="submit" :loading="isLoading" :disabled="isLoading || !meta.valid">
                    {{ mode === 'create' ? t('createOrUpdateCeremony.saveInformation') : t('common.update') }}
                </AppButton>
            </div>
        </form>
    </AppModal>
</template>

<style scoped>


.rounded-\[2rem\]::before {
    content: '';
    position: absolute;
    top: 15px;
    left: 15px;
    width: 30px;
    height: 30px;
    border-top: 2px solid rgba(217, 119, 6, 0.08);
    border-left: 2px solid rgba(217, 119, 6, 0.08);
    border-radius: 10px 0 0 0;
    pointer-events: none;
}
</style>

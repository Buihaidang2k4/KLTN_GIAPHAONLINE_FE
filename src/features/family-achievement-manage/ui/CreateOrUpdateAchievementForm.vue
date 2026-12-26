<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { computed, onUnmounted, ref, watch } from 'vue'
import { Field, ErrorMessage, useForm } from 'vee-validate'
import type {
    FamilyAchievementReq,
    FamilyAchievementRes,
    UpdateFamilyAchievementReq
} from '@/shared/types/family/family-achievement.types'
import { formatDate } from '@/shared/utils/format-date';
import { Camera, X, Save, Scroll, Trophy, BookmarkCheck, History, User, ArrowLeft } from 'lucide-vue-next'
import { z } from 'zod'
import { toTypedSchema } from '@vee-validate/zod'
import { t } from '@/shared/i18n'
import { ACHIEVEMENT_TYPE } from '@/shared/constants/type.constants'


const props = defineProps<{
    show: boolean
    mode: 'create' | 'update'
    achievement?: FamilyAchievementRes | null
    isLoading?: boolean
}>()

const emit = defineEmits<{
    submit: [payload: {
        data: FamilyAchievementReq | UpdateFamilyAchievementReq
        evidenceFile: File | null
    }]
    close: []
}>()


const achievementTypes = [
    { value: ACHIEVEMENT_TYPE.EDUCATION, label: t('createOrUpdateAchievement.education') },
    { value: ACHIEVEMENT_TYPE.AWARD, label: t('createOrUpdateAchievement.award') },
    { value: ACHIEVEMENT_TYPE.CERTIFICATE, label: t('createOrUpdateAchievement.certificate') },
    { value: ACHIEVEMENT_TYPE.TITLE, label: t('createOrUpdateAchievement.title') },
    { value: ACHIEVEMENT_TYPE.OTHER, label: t('ceremonyType.other') }
]


const initialValues = computed(() => ({
    achievementId: props.achievement?.achievementId ?? '',
    name: props.achievement?.name ?? '',
    achievementType: props.achievement?.achievementType,
    personName: props.achievement?.personName ?? '',
    rank: props.achievement?.rank ?? '',
    organization: props.achievement?.organization ?? '',
    achievedDate: props.achievement?.achievedDate ?? '',
    description: props.achievement?.description ?? '',
    evidencePath: props.achievement?.evidencePath ?? '',
    evidenceUrl: props.achievement?.evidenceUrl ?? ''
}))

// valid 
const validationSchema = toTypedSchema(
    z.object({
        achievementId: z.union([z.number(), z.string()]).optional(),

        personName: z.string().trim().min(1, t('createOrUpdateAchievement.pleaseEnterTheAchieversName'))
            .max(30, t('createOrUpdateAchievement.nameMustNotExceed30')),

        name: z
            .string()
            .trim()
            .min(1, t('createOrUpdateAchievement.pleaseEnterTheAchievementName'))
            .max(255, t('createOrUpdateAchievement.achievementNameMustNotExceed')),

        achievementType: z.nativeEnum(ACHIEVEMENT_TYPE, { errorMap: () => ({ message: t('createOrUpdateAchievement.pleaseSelectAnAchievementType') }) }),


        organization: z
            .string()
            .trim()
            .max(255, t('createOrUpdateAchievement.organisationMustNotExceed255'))
            .optional()
            .or(z.literal('')),

        achievedDate: z
            .string()
            .min(1, t('createOrUpdateAchievement.pleaseSelectTheDateAchieved'))
            .refine(v => !Number.isNaN(Date.parse(v)), {
                message: t('createOrUpdateAchievement.invalidDate')
            })
        ,
        rank: z.string().trim()
            .max(100, t('createOrUpdateAchievement.rankMustNotExceed100'))
            .optional()
            .or(z.literal('')),

        description: z
            .string()
            .trim()
            .max(1000, t('createOrUpdateAchievement.descriptionMustNotExceed1000'))
            .optional()
            .or(z.literal('')),

        evidenceUrl: z.string().optional().or(z.literal(''))
    })
)


const { resetForm, handleSubmit, meta } = useForm({
    initialValues: initialValues.value,
    validationSchema,
})

watch(
    () => props.achievement,
    (val) => {
        resetForm({
            values: {
                achievementId: val?.achievementId ?? '',
                personName: val?.personName ?? '',
                name: val?.name ?? '',
                achievementType: val?.achievementType,
                rank: val?.rank ?? '',
                organization: val?.organization ?? '',
                achievedDate: val?.achievedDate ?? '',
                description: val?.description ?? '',
            }
        })
    },
    { immediate: true }
)


const selectedEvidenceFile = ref<File | null>(null)
const previewEvidenceUrl = ref('')

const displayImageUrl = computed(() => {
    if (previewEvidenceUrl.value) return previewEvidenceUrl.value
    if (initialValues.value.evidenceUrl) return initialValues.value.evidenceUrl
    return ''
})

onUnmounted(() => {
    if (previewEvidenceUrl.value) {
        URL.revokeObjectURL(previewEvidenceUrl.value)
    }
})

const onSelectEvidenceImage = (event: Event) => {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]

    if (!file) return

    selectedEvidenceFile.value = file

    if (previewEvidenceUrl.value)
        URL.revokeObjectURL(previewEvidenceUrl.value)

    previewEvidenceUrl.value = URL.createObjectURL(file);
}

const removeSelectedImage = () => {
    selectedEvidenceFile.value = null
    if (previewEvidenceUrl.value)
        URL.revokeObjectURL(previewEvidenceUrl.value)
    previewEvidenceUrl.value = ''
}

const onSubmit = handleSubmit((data) => {
    emit('submit', {
        data: data as FamilyAchievementReq | UpdateFamilyAchievementReq,
        evidenceFile: selectedEvidenceFile.value
    })
})


const handleClose = () => {
    selectedEvidenceFile.value = null

    if (previewEvidenceUrl.value)
        URL.revokeObjectURL(previewEvidenceUrl.value)

    previewEvidenceUrl.value = ''

    emit('close')
}

const titleText = computed(() => props.mode === 'create' ? t('createOrUpdateAchievement.honourAchievement') : t('createOrUpdateAchievement.updateHonour'));

</script>

<template>
    <AppModal
        :open="show"
        :title="titleText"
        :subtitle="t('createOrUpdateAchievement.recordYourDescendantsOutstandingEfforts')"
        :icon="Trophy"
        size="full"
        flush
        @close="handleClose"
    >
        <div class="grid grid-cols-1 md:grid-cols-[40%_60%] flex-1 overflow-hidden">

            <!-- LEFT: PREVIEW & IMAGE -->
            <div class="relative flex flex-col bg-amber-50/20 border-b md:border-b-0 md:border-r border-amber-100/50 h-full overflow-hidden">
                <!-- Subtle Ornament -->
                <div class="absolute top-12 left-12 text-amber-900/[0.03] pointer-events-none">
                    <Trophy :size="160" />
                </div>

                <div class="flex-1 flex flex-col p-6 min-h-0 overflow-y-auto custom-scrollbar">
                    <!-- Image Card -->
                    <div class="relative group min-h-[300px] flex-1 rounded-3xl overflow-hidden bg-white shadow-inner border border-amber-200/40 shrink-0 mb-6">
                        <img v-if="displayImageUrl" :src="displayImageUrl" :alt="t('createOrUpdateAchievement.evidence')"
                            class="h-full w-full object-cover transition duration-700 group-hover:scale-110" />

                        <div v-else class="flex h-full w-full flex-col items-center justify-center p-8 text-center bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.05),transparent)]">
                            <div class="w-20 h-20 mb-4 bg-amber-50 rounded-2xl flex items-center justify-center shadow-sm">
                                <Trophy :size="32" class="text-amber-500" />
                            </div>
                            <p class="text-sm font-black text-slate-800 uppercase tracking-widest">{{ t('createOrUpdateAchievement.noEvidenceYet') }}</p>
                            <p class="mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{{ t('createOrUpdateAchievement.certificateOrMemorialPhoto') }}</p>
                        </div>

                        <!-- Upload Overlay -->
                        <label class="absolute inset-0 bg-slate-900/0 hover:bg-slate-900/40 transition-all cursor-pointer flex flex-col items-center justify-center opacity-0 hover:opacity-100">
                            <Camera :size="32" class="text-white mb-2" />
                            <span class="text-white text-xs font-bold uppercase tracking-widest">{{ t('createOrUpdateAchievement.changePhoto') }}</span>
                            <input type="file" accept="image/*" class="hidden" @change="onSelectEvidenceImage" />
                        </label>

                        <div v-if="selectedEvidenceFile"
                            class="absolute top-4 right-4 px-3 py-1 bg-amber-500 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
                            {{ t('createOrUpdateAchievement.newPhoto') }}
                        </div>
                    </div>

                    <!-- Preview Info -->
                    <div class="p-5 bg-white rounded-2xl border border-amber-100/50 shadow-sm relative overflow-hidden shrink-0">
                        <div class="absolute top-0 right-0 p-3 opacity-5">
                            <Scroll :size="48" />
                        </div>
                        <span class="text-[9px] font-black text-amber-600 uppercase tracking-[0.2em] mb-1 block">{{ t('createOrUpdateAchievement.achiever') }}</span>
                        <h4 class="text-lg font-black text-slate-900 truncate leading-tight">
                            {{ achievement?.personName || t('createOrUpdateAchievement.memberName') }}
                        </h4>
                        <div class="mt-2 flex items-center gap-2">
                            <div class="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                            <p class="text-xs font-bold text-slate-500 italic truncate">
                                {{ achievement?.name || t('createOrUpdateAchievement.honouringFamilyAchievements') }}
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Image Management Footer -->
                <div v-if="selectedEvidenceFile" class="p-4 bg-white/50 border-t border-amber-100/30 shrink-0">
                    <div class="flex items-center justify-between gap-3 bg-white p-2 rounded-xl border border-amber-100">
                        <div class="min-w-0 px-1">
                            <p class="text-[10px] font-bold text-slate-700 truncate">{{ selectedEvidenceFile.name }}</p>
                        </div>
                        <AppIconButton :icon="X" :label="t('createOrUpdateAchievement.removePhoto')" variant="danger" size="sm" @click="removeSelectedImage" />
                    </div>
                </div>
            </div>

            <!-- RIGHT: FORM SECTION -->
            <div class="flex flex-col h-full overflow-hidden">
                <!-- Header -->

                <!-- Scrollable Form Body -->
                <div class="custom-scrollbar flex-1 overflow-y-auto px-8 pb-4">
                    <form id="achievementForm" :key="mode + (achievement?.achievementId ?? 'new')" @submit.prevent="onSubmit" class="space-y-5 pt-2">
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">

                            <!-- Tên người đạt -->
                            <div class="sm:col-span-2 space-y-1.5">
                                <label class="app-label flex items-center gap-2">
                                    <User :size="14" class="text-amber-600/70" />
                                    {{ t('createOrUpdateAchievement.achieversName') }} <span class="text-red-400">*</span>
                                </label>
                                <Field name="personName" type="text" :placeholder="t('createOrUpdateAchievement.eGJohnNguyen')"
                                    validate-on-blur
                                    class="app-control w-full" />
                                <ErrorMessage name="personName" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                            </div>

                            <!-- Tên thành tích -->
                            <div class="sm:col-span-2 space-y-1.5">
                                <label class="app-label flex items-center gap-2">
                                    <BookmarkCheck :size="14" class="text-amber-600/70" />
                                    {{ t('createOrUpdateAchievement.achievementName') }} <span class="text-red-400">*</span>
                                </label>
                                <Field name="name" type="text" validate-on-blur
                                    :placeholder="t('createOrUpdateAchievement.eGFirstPrizeProvincial')"
                                    class="app-control w-full" />
                                <ErrorMessage name="name" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                            </div>

                            <!-- Loại thành tích -->
                            <div class="space-y-1.5">
                                <label class="app-label block">
                                    {{ t('createOrUpdateAchievement.category') }} <span class="text-red-400">*</span>
                                </label>
                                <Field as="select" name="achievementType" validate-on-blur
                                    class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-500/5 transition-all shadow-sm appearance-none cursor-pointer">
                                    <option :value="undefined">{{ t('createOrUpdateAchievement.selectAnAchievementType') }}</option>
                                    <option v-for="item in achievementTypes" :key="item.value" :value="item.value">
                                        {{ item.label }}
                                    </option>
                                </Field>
                                <ErrorMessage name="achievementType" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                            </div>

                            <!-- Thứ hạng -->
                            <div class="space-y-1.5">
                                <label class="app-label block">
                                    {{ t('createOrUpdateAchievement.rankTitle') }}
                                </label>
                                <Field name="rank" type="text" :placeholder="t('createOrUpdateAchievement.eGFirstPrizeTop')"
                                    validate-on-blur
                                    class="app-control w-full" />
                            </div>

                            <!-- Tổ chức -->
                            <div class="space-y-1.5">
                                <label class="app-label block">
                                    {{ t('createOrUpdateAchievement.awardingOrganisation') }}
                                </label>
                                <Field name="organization" type="text" :placeholder="t('createOrUpdateAchievement.eGHaNamDepartment')"
                                    validate-on-blur
                                    class="app-control w-full" />
                            </div>

                            <!-- Ngày đạt được -->
                            <div class="space-y-1.5">
                                <label class="app-label block">
                                    {{ t('createOrUpdateAchievement.dateAchieved') }} <span class="text-red-400">*</span>
                                </label>
                                <Field name="achievedDate" type="date" validate-on-blur
                                    class="app-control w-full" />
                                <ErrorMessage name="achievedDate" class="mt-1 ml-1 block text-[10px] font-bold text-red-500" />
                            </div>

                            <!-- Mô tả -->
                            <div class="sm:col-span-2 space-y-1.5">
                                <label class="app-label block">
                                    {{ t('createOrUpdateAchievement.meaningDetails') }}
                                </label>
                                <Field as="textarea" name="description" rows="3" validate-on-blur
                                    :placeholder="t('createOrUpdateAchievement.shareMoreAboutTheEffort')"
                                    class="app-control w-full resize-none" />
                            </div>
                        </div>

                        <!-- Audit Info -->
                        <div v-if="achievement"
                            class="flex items-center justify-between p-4 bg-amber-50/40 rounded-2xl border border-amber-100/30">
                            <div class="flex items-center gap-3">
                                <div class="p-2 bg-white rounded-xl shadow-sm">
                                    <History :size="16" class="text-amber-600" />
                                </div>
                                <div class="flex flex-col">
                                    <span class="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{{ t('createOrUpdateAchievement.honourHistory') }}</span>
                                    <span class="text-[11px] font-bold text-slate-700">{{ formatDate(achievement.updatedAt || achievement.createdAt) }}</span>
                                </div>
                            </div>
                            <span class="text-[10px] font-bold text-amber-700/60 uppercase">{{ t('createOrUpdateAchievement.recordSaved') }}</span>
                        </div>
                    </form>
                </div>

                <!-- Fixed Footer Actions -->
                <div class="shrink-0 flex items-center justify-end gap-3 px-8 py-5 border-t border-amber-100/30 bg-surface/80 backdrop-blur-sm">
                    <AppButton :icon="ArrowLeft" variant="secondary" @click="handleClose">
                        {{ t('common.back') }}
                    </AppButton>

                    <AppButton
                        :icon="Save"
                        type="submit"
                        :loading="isLoading"
                        form="achievementForm"
                        :disabled="isLoading || !meta.valid">
                        {{ mode === 'create' ? t('createOrUpdateAchievement.honourNow') : t('common.update') }}
                    </AppButton>
                </div>
            </div>
        </div>

        <!-- Decorative footer line -->
    </AppModal>
</template>

<style scoped>

.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #3a3a2815;
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #3a3a2830;
}


.rounded-\[2\.5rem\]::before {
    content: '';
    position: absolute;
    top: 20px;
    left: 20px;
    width: 40px;
    height: 40px;
    border-top: 2px solid rgba(217, 119, 6, 0.08);
    border-left: 2px solid rgba(217, 119, 6, 0.08);
    border-radius: 12px 0 0 0;
    pointer-events: none;
}
</style>
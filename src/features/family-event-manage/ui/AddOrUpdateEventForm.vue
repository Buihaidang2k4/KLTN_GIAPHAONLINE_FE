<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppSegmented from '@/shared/ui/AppSegmented.vue'
import { computed, ref, watch } from 'vue'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { Save, ArrowLeft, CalendarCheck, CalendarDays, ChevronDown, Moon, Sun, Repeat, CalendarClock } from 'lucide-vue-next'
import type { CalendarType, FamilyEventReq, FamilyEventRes, FamilyEventStatus, ReminderEventType, RepeatType } from '@/shared/types/family/family-event.types'
import { t } from '@/shared/i18n'
import { CALENDAR_TYPE, FAMILY_EVENT_STATUS, NO_REMINDER, REMINDER_EVENT_TYPE, REPEAT_TYPE } from '@/shared/constants/type.constants'
import { EVENT_PRESETS, type EventPreset } from '../model/event-presets'

const props = defineProps<{
    show: boolean
    mode: 'create' | 'update'
    /** Sự kiện đang sửa, hoặc sự kiện được nhân bản khi mode là create. */
    event?: FamilyEventRes | null
    preset?: EventPreset | null
    isLoading?: boolean
}>()

const emit = defineEmits<{
    close: []
    submit: [payload: FamilyEventReq]
}>()

const DEFAULT_TIME = '08:00:00'
const currentYear = new Date().getFullYear()

const title = computed(() =>
    props.mode === 'create' ? t('addOrUpdateEvent.recordEvent') : t('addOrUpdateEvent.updateEvent')
)

const validationSchema = toTypedSchema(
    z.object({
        eventName: z
            .string()
            .trim()
            .min(1, t('addOrUpdateEvent.eventNameIsRequired'))
            .max(255, t('addOrUpdateEvent.eventNameMustNotExceed')),
        eventTime: z.string(),
        day: z.number().min(1).max(31).nullable(),
        month: z.number().min(1).max(12).nullable(),
        year: z.number().nullable(),
        calendarType: z.nativeEnum(CALENDAR_TYPE),
        repeatType: z.nativeEnum(REPEAT_TYPE),
        reminderType: z.union([z.literal(NO_REMINDER), z.nativeEnum(REMINDER_EVENT_TYPE)]),
        status: z.nativeEnum(FAMILY_EVENT_STATUS),
        location: z.string().trim().max(255, t('addOrUpdateEvent.venueMustNotExceed255')),
        locationMapUrl: z.string().trim().max(500, t('addOrUpdateEvent.mapLinkMustNotExceed')),
        note: z.string().trim().max(1000, t('addOrUpdateEvent.notesMustNotExceed1000'))
    })
        .superRefine((data, ctx) => {
            const issue = (path: string, message: string) =>
                ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message })

            if (data.day === null || (data.repeatType !== REPEAT_TYPE.MONTHLY && data.month === null)) {
                issue('day', t('addOrUpdateEvent.dayIsRequired'))
            } else if (data.calendarType === CALENDAR_TYPE.LUNAR && data.day > 30) {
                issue('day', t('addOrUpdateEvent.lunarDayMax'))
            }
            if (data.repeatType === REPEAT_TYPE.NONE && (!data.year || data.year < 1900 || data.year > 3000)) {
                issue('year', t('addOrUpdateEvent.aNonRepeatingEventRequires'))
            }
        })
)

const toNumber = (value?: string | number | null) => (value ? Number(value) : null)

const getInitialValues = () => {
    const event = props.event
    const preset = props.preset

    return {
        eventName: event?.eventName ?? preset?.name() ?? '',
        eventTime: event ? (event.eventTime ?? '') : DEFAULT_TIME,
        day: toNumber(event?.day ?? preset?.day),
        month: toNumber(event?.month ?? preset?.month),
        year: toNumber(event?.year) ?? currentYear,
        calendarType: (event?.calendarType ?? preset?.calendarType ?? CALENDAR_TYPE.SOLAR) as CalendarType,
        repeatType: (event?.repeatType ?? preset?.repeatType ?? REPEAT_TYPE.YEARLY) as RepeatType,
        reminderType: (event ? (event.reminderType ?? NO_REMINDER) : REMINDER_EVENT_TYPE.DAY_7) as ReminderEventType,
        status: (event?.status ?? FAMILY_EVENT_STATUS.ACTIVE) as FamilyEventStatus,
        location: event?.location ?? '',
        locationMapUrl: event?.locationMapUrl ?? '',
        note: event?.note ?? ''
    }
}

const { handleSubmit, resetForm, setFieldValue, values, errors, submitCount } = useForm({
    initialValues: getInitialValues(),
    validationSchema
})

const nameInput = ref<HTMLInputElement | null>(null)
const showDetails = ref(false)

watch(
    () => [props.show, props.event, props.preset, props.mode],
    () => {
        if (!props.show) return

        resetForm({ values: getInitialValues() })
        showDetails.value = props.mode === 'update'
        // Đợi hộp thoại nhận tiêu điểm xong rồi mới đưa con trỏ vào ô tên
        setTimeout(() => nameInput.value?.focus(), 80)
    },
    { immediate: true }
)

const applyPreset = (preset: EventPreset) => {
    setFieldValue('eventName', preset.name())
    setFieldValue('calendarType', preset.calendarType)
    setFieldValue('repeatType', preset.repeatType)
    setFieldValue('day', preset.day ?? null)
    setFieldValue('month', preset.month ?? null)
    nameInput.value?.focus()
}

const isLunar = computed(() => values.calendarType === CALENDAR_TYPE.LUNAR)
const isMonthly = computed(() => values.repeatType === REPEAT_TYPE.MONTHLY)
const isOnce = computed(() => values.repeatType === REPEAT_TYPE.NONE)

const pad = (value: number) => String(value).padStart(2, '0')

/** Ô chọn ngày của lịch dương; ghép từ ba trường ngày, tháng, năm. */
const solarDate = computed({
    get: () => {
        const { day, month, year } = values
        if (!day || !month) return ''
        // 29/02 lặp hằng năm: lấy một năm nhuận để ô ngày hiển thị được
        const shownYear = !isOnce.value && day === 29 && month === 2 ? 2028 : (year || currentYear)
        return `${shownYear}-${pad(month)}-${pad(day)}`
    },
    set: (value: string) => {
        const [year, month, day] = value.split('-').map(Number)
        setFieldValue('day', day || null)
        setFieldValue('month', month || null)
        setFieldValue('year', year || currentYear)
    }
})

const selectValue = (event: Event) => Number((event.target as HTMLSelectElement).value) || null

const dateSummary = computed(() => {
    const { day, month, year } = values
    if (!day || (!isMonthly.value && !month)) return ''

    const calendar = isLunar.value ? t('addOrUpdateEvent.lunarCalendar') : t('addOrUpdateEvent.solarCalendar')
    if (isMonthly.value) return t('addOrUpdateEvent.summaryMonthly', { day, calendar })
    if (isOnce.value) return t('addOrUpdateEvent.summaryOnce', { date: `${day}/${month}/${year ?? ''}`, calendar })
    return t('addOrUpdateEvent.summaryYearly', { date: `${day}/${month}`, calendar })
})

const CALENDAR_OPTIONS = [
    { value: CALENDAR_TYPE.SOLAR, label: t('addOrUpdateEvent.solarCalendar'), icon: Sun },
    { value: CALENDAR_TYPE.LUNAR, label: t('addOrUpdateEvent.lunarCalendar'), icon: Moon },
]

const REPEAT_OPTIONS = [
    { value: REPEAT_TYPE.YEARLY, label: t('familyEvents.yearly'), icon: Repeat },
    { value: REPEAT_TYPE.NONE, label: t('addOrUpdateEvent.oneTimeOnly'), icon: CalendarClock },
    { value: REPEAT_TYPE.MONTHLY, label: t('familyEvents.monthly'), icon: CalendarDays },
]

const REMINDER_OPTIONS = [
    { value: NO_REMINDER, label: t('addOrUpdateEvent.noReminder') },
    { value: REMINDER_EVENT_TYPE.DAY_1, label: t('addOrUpdateEvent.text1DayBefore') },
    { value: REMINDER_EVENT_TYPE.DAY_3, label: t('addOrUpdateEvent.text3DaysBefore') },
    { value: REMINDER_EVENT_TYPE.DAY_7, label: t('addOrUpdateEvent.text7DaysBefore') },
    { value: REMINDER_EVENT_TYPE.DAY_15, label: t('addOrUpdateEvent.text15DaysBefore') },
    { value: REMINDER_EVENT_TYPE.MONTH_1, label: t('addOrUpdateEvent.text1MonthBefore') },
]

const firstError = (field: keyof typeof errors.value) => (submitCount.value > 0 ? errors.value[field] : undefined)

const onSubmit = handleSubmit(
    data => {
        const time = data.eventTime.length === 5 ? `${data.eventTime}:00` : data.eventTime

        emit('submit', {
            eventName: data.eventName.trim(),
            eventTime: time || null,
            day: String(data.day),
            month: data.repeatType === REPEAT_TYPE.MONTHLY ? '' : String(data.month),
            year: data.repeatType === REPEAT_TYPE.NONE ? String(data.year) : '',
            calendarType: data.calendarType,
            repeatType: data.repeatType,
            reminderType: (data.reminderType || undefined) as ReminderEventType,
            status: data.status,
            location: data.location.trim(),
            locationMapUrl: data.locationMapUrl.trim(),
            note: data.note.trim()
        })
    },
    ({ errors: invalid }) => {
        if (invalid.location || invalid.locationMapUrl || invalid.note) showDetails.value = true
    }
)
</script>

<template>
    <AppModal :open="show" :title="title" :icon="CalendarCheck" size="lg" @close="emit('close')">
        <form id="eventForm" class="space-y-5" novalidate @submit.prevent="onSubmit">

            <div v-if="mode === 'create'" class="flex flex-wrap gap-2">
                <button v-for="item in EVENT_PRESETS" :key="item.key" type="button"
                    class="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand"
                    @click="applyPreset(item)">
                    <component :is="item.icon" class="size-3.5" aria-hidden="true" />
                    {{ item.label() }}
                </button>
            </div>

            <label class="block space-y-1.5">
                <span class="app-label block">{{ t('addOrUpdateEvent.eventName') }} <span class="text-red-400">*</span></span>
                <input ref="nameInput" :value="values.eventName" type="text" class="app-control w-full"
                    :placeholder="t('addOrUpdateEvent.eGPhanFamilyAncestral')"
                    @input="setFieldValue('eventName', ($event.target as HTMLInputElement).value)" />
                <span v-if="firstError('eventName')" class="block text-xs font-semibold text-red-500">{{ firstError('eventName') }}</span>
            </label>

            <div class="space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="app-label">{{ t('addOrUpdateEvent.eventDay') }} <span class="text-red-400">*</span></span>
                    <AppSegmented :model-value="values.calendarType" :options="CALENDAR_OPTIONS"
                        :label="t('addOrUpdateEvent.calendarType')"
                        @update:model-value="setFieldValue('calendarType', $event as CalendarType)" />
                </div>

                <input v-if="!isLunar && !isMonthly" v-model="solarDate" type="date" min="1900-01-01" max="3000-12-31"
                    class="app-control w-full" :aria-label="t('addOrUpdateEvent.eventDay')" />

                <div v-else class="flex gap-3">
                    <select class="app-control w-full" :value="values.day ?? ''" :aria-label="t('addOrUpdateEvent.day')"
                        @change="setFieldValue('day', selectValue($event))">
                        <option value="">{{ t('addOrUpdateEvent.day') }}</option>
                        <option v-for="n in (isLunar ? 30 : 31)" :key="n" :value="n">{{ t('addOrUpdateEvent.dayNumber', { n }) }}</option>
                    </select>
                    <select v-if="!isMonthly" class="app-control w-full" :value="values.month ?? ''" :aria-label="t('addOrUpdateEvent.month')"
                        @change="setFieldValue('month', selectValue($event))">
                        <option value="">{{ t('addOrUpdateEvent.month') }}</option>
                        <option v-for="n in 12" :key="n" :value="n">{{ t('addOrUpdateEvent.monthNumber', { n }) }}</option>
                    </select>
                    <input v-if="isOnce" type="number" min="1900" max="3000" class="app-control w-full"
                        :value="values.year ?? ''" :aria-label="t('addOrUpdateEvent.eventYear')"
                        :placeholder="t('addOrUpdateEvent.eventYear')"
                        @input="setFieldValue('year', Number(($event.target as HTMLInputElement).value) || null)" />
                </div>
                <span v-if="firstError('day') || firstError('year')" class="block text-xs font-semibold text-red-500">
                    {{ firstError('day') || firstError('year') }}
                </span>
            </div>

            <div class="space-y-1.5">
                <span class="app-label block">{{ t('addOrUpdateEvent.repeatCycle') }}</span>
                <AppSegmented :model-value="values.repeatType" :options="REPEAT_OPTIONS"
                    :label="t('addOrUpdateEvent.repeatCycle')"
                    @update:model-value="setFieldValue('repeatType', $event as RepeatType)" />
            </div>

            <label class="block space-y-1.5">
                <span class="app-label block">{{ t('addOrUpdateEvent.reminderNotification') }}</span>
                <select class="app-control w-full" :value="values.reminderType"
                    @change="setFieldValue('reminderType', Number(($event.target as HTMLSelectElement).value) as ReminderEventType)">
                    <option v-for="item in REMINDER_OPTIONS" :key="item.value" :value="item.value">{{ item.label }}</option>
                </select>
            </label>

            <p v-if="dateSummary" class="rounded-xl bg-brand-soft px-4 py-2.5 text-sm font-semibold text-brand">
                {{ dateSummary }}
            </p>

            <button type="button" class="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-brand"
                :aria-expanded="showDetails" @click="showDetails = !showDetails">
                <ChevronDown class="size-4 transition-transform" :class="{ 'rotate-180': showDetails }" aria-hidden="true" />
                {{ t('addOrUpdateEvent.moreDetails') }}
            </button>

            <div v-show="showDetails" class="space-y-4">
                <label class="block space-y-1.5">
                    <span class="app-label block">{{ t('addOrUpdateEvent.startTime') }}</span>
                    <input type="time" class="app-control w-full" :value="values.eventTime?.slice(0, 5)"
                        @input="setFieldValue('eventTime', ($event.target as HTMLInputElement).value)" />
                </label>

                <label class="block space-y-1.5">
                    <span class="app-label block">{{ t('addOrUpdateEvent.venue') }}</span>
                    <input type="text" class="app-control w-full" :value="values.location"
                        :placeholder="t('addOrUpdateEvent.eGNguyenFamilyShrine')"
                        @input="setFieldValue('location', ($event.target as HTMLInputElement).value)" />
                    <span v-if="firstError('location')" class="block text-xs font-semibold text-red-500">{{ firstError('location') }}</span>
                </label>

                <label class="block space-y-1.5">
                    <span class="app-label block">{{ t('addOrUpdateEvent.mapLinkGoogleMaps') }}</span>
                    <input type="url" class="app-control w-full" :value="values.locationMapUrl"
                        placeholder="https://maps.google.com/..."
                        @input="setFieldValue('locationMapUrl', ($event.target as HTMLInputElement).value)" />
                    <span v-if="firstError('locationMapUrl')" class="block text-xs font-semibold text-red-500">{{ firstError('locationMapUrl') }}</span>
                </label>

                <label class="block space-y-1.5">
                    <span class="app-label block">{{ t('addOrUpdateEvent.additionalNotes') }}</span>
                    <textarea rows="3" class="app-control w-full resize-none" :value="values.note"
                        :placeholder="t('addOrUpdateEvent.preparationDetailsOrSpecialNotes')"
                        @input="setFieldValue('note', ($event.target as HTMLTextAreaElement).value)"></textarea>
                    <span v-if="firstError('note')" class="block text-xs font-semibold text-red-500">{{ firstError('note') }}</span>
                </label>

                <label class="flex cursor-pointer items-center gap-2 text-sm text-ink">
                    <input type="checkbox" class="size-4" :checked="values.status === FAMILY_EVENT_STATUS.INACTIVE"
                        @change="setFieldValue('status', ($event.target as HTMLInputElement).checked ? FAMILY_EVENT_STATUS.INACTIVE : FAMILY_EVENT_STATUS.ACTIVE)" />
                    {{ t('addOrUpdateEvent.hideEvent') }}
                </label>
            </div>
        </form>

        <template #footer>
            <div class="flex items-center justify-end gap-3">
                <AppButton :icon="ArrowLeft" variant="secondary" @click="emit('close')">
                    {{ t('common.back') }}
                </AppButton>
                <AppButton :icon="Save" type="submit" form="eventForm" :loading="isLoading">
                    {{ mode === 'create' ? t('addOrUpdateEvent.record') : t('common.update') }}
                </AppButton>
            </div>
        </template>
    </AppModal>
</template>

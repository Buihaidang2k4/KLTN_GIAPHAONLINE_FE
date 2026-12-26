<script setup lang="ts">
import { computed } from 'vue'
import { Bell, Clock, Copy, EyeOff, MapPin, Pencil, Trash2 } from 'lucide-vue-next'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import type { FamilyEventRes } from '@/shared/types/family/family-event.types'
import { CALENDAR_TYPE, FAMILY_EVENT_STATUS, REMINDER_EVENT_TYPE, REPEAT_TYPE } from '@/shared/constants/type.constants'
import { t } from '@/shared/i18n'

const props = defineProps<{
    event: FamilyEventRes
    canManage: boolean
}>()

defineEmits<{
    edit: []
    duplicate: []
    delete: []
}>()

const nextDate = computed(() =>
    props.event.nextOccurrenceDate ? new Date(`${props.event.nextOccurrenceDate}T00:00:00`) : null
)

const daysLeft = computed(() => {
    if (!nextDate.value) return null
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return Math.round((nextDate.value.getTime() - today.getTime()) / 86_400_000)
})

const countdown = computed(() => {
    const days = daysLeft.value
    if (days === null || days < 0) return { label: t('familyEvents.passed'), class: 'bg-slate-100 text-slate-500' }
    if (days === 0) return { label: t('familyEvents.today'), class: 'bg-red-100 text-red-600' }
    if (days === 1) return { label: t('familyEvents.tomorrow'), class: 'bg-amber-100 text-amber-700' }
    return {
        label: t('familyEvents.daysLeft', { n: days }),
        class: days <= 7 ? 'bg-amber-100 text-amber-700' : 'bg-brand-soft text-brand'
    }
})

/** Ô lịch bên trái là ngày dương của lần tới; sự kiện đã qua thì hiện ngày đã ghi. */
const tileDay = computed(() => nextDate.value?.getDate() ?? props.event.day)
const tileMonth = computed(() => (nextDate.value ? nextDate.value.getMonth() + 1 : props.event.month))

const dateText = computed(() => {
    const { day, month, year, calendarType, repeatType } = props.event
    const calendar = calendarType === CALENDAR_TYPE.LUNAR ? t('addOrUpdateEvent.lunarCalendar') : t('addOrUpdateEvent.solarCalendar')

    if (repeatType === REPEAT_TYPE.MONTHLY) return t('addOrUpdateEvent.summaryMonthly', { day, calendar })
    if (repeatType === REPEAT_TYPE.YEARLY) return t('addOrUpdateEvent.summaryYearly', { date: `${day}/${month}`, calendar })
    return t('addOrUpdateEvent.summaryOnce', { date: [day, month, year].filter(Boolean).join('/'), calendar })
})

const reminderText = computed(() => {
    const labels: Record<number, string> = {
        [REMINDER_EVENT_TYPE.DAY_1]: t('addOrUpdateEvent.text1DayBefore'),
        [REMINDER_EVENT_TYPE.DAY_3]: t('addOrUpdateEvent.text3DaysBefore'),
        [REMINDER_EVENT_TYPE.DAY_7]: t('addOrUpdateEvent.text7DaysBefore'),
        [REMINDER_EVENT_TYPE.DAY_15]: t('addOrUpdateEvent.text15DaysBefore'),
        [REMINDER_EVENT_TYPE.MONTH_1]: t('addOrUpdateEvent.text1MonthBefore')
    }
    return props.event.reminderType ? labels[props.event.reminderType] : ''
})

const isHidden = computed(() => props.event.status === FAMILY_EVENT_STATUS.INACTIVE)
</script>

<template>
    <article class="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:gap-4"
        :class="{ 'opacity-60': isHidden }">
        <div class="flex min-w-0 flex-1 items-start gap-4">
            <div class="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-soft text-brand">
                <span class="text-2xl font-black leading-none">{{ tileDay }}</span>
                <span v-if="tileMonth" class="mt-1 text-[11px] font-bold">{{ t('addOrUpdateEvent.monthNumber', { n: tileMonth }) }}</span>
            </div>

            <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                    <h3 class="truncate text-base font-bold text-ink">{{ event.eventName }}</h3>
                    <span class="whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold" :class="countdown.class">
                        {{ countdown.label }}
                    </span>
                    <span v-if="isHidden" class="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-500">
                        <EyeOff class="size-3" aria-hidden="true" />{{ t('addOrUpdateEvent.hidden') }}
                    </span>
                </div>

                <p class="mt-1 text-sm text-ink-muted">{{ dateText }}</p>

                <div class="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                    <span v-if="event.eventTime" class="inline-flex items-center gap-1">
                        <Clock class="size-3.5" aria-hidden="true" />{{ event.eventTime.slice(0, 5) }}
                    </span>
                    <a v-if="event.locationMapUrl" :href="event.locationMapUrl" target="_blank" rel="noopener noreferrer"
                        class="inline-flex items-center gap-1 font-semibold text-brand hover:underline">
                        <MapPin class="size-3.5" aria-hidden="true" />{{ event.location || t('familyEvents.viewMap') }}
                    </a>
                    <span v-else-if="event.location" class="inline-flex items-center gap-1">
                        <MapPin class="size-3.5" aria-hidden="true" />{{ event.location }}
                    </span>
                    <span v-if="reminderText" class="inline-flex items-center gap-1">
                        <Bell class="size-3.5" aria-hidden="true" />{{ reminderText }}
                    </span>
                </div>

                <p v-if="event.note" class="mt-1.5 line-clamp-2 text-xs text-slate-400">{{ event.note }}</p>
            </div>
        </div>

        <div v-if="canManage" class="flex shrink-0 justify-end gap-1">
            <AppIconButton :icon="Pencil" :label="t('familyEvents.editEvent')" variant="brand" size="sm" @click="$emit('edit')" />
            <AppIconButton :icon="Copy" :label="t('familyEvents.duplicateEvent')" size="sm" @click="$emit('duplicate')" />
            <AppIconButton :icon="Trash2" :label="t('familyEvents.deleteEvent')" variant="danger" size="sm" @click="$emit('delete')" />
        </div>
    </article>
</template>

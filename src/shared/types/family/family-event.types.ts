import type { CalendarType } from '@/shared/constants/type.constants'
import type { FamilyEventStatus } from '@/shared/constants/type.constants'
import type { ReminderEventType } from '@/shared/constants/type.constants'
import type { RepeatType } from '@/shared/constants/type.constants'
export type { FamilyEventStatus } from '@/shared/constants/type.constants'
export type { CalendarType } from '@/shared/constants/type.constants'
export type { RepeatType } from '@/shared/constants/type.constants'
export type { ReminderEventType } from '@/shared/constants/type.constants'

export interface FamilyEventReq {
    eventName: string
    eventTime?: string | null
    day?: string,
    month?: string,
    year?: string | null,
    location?: string | null
    locationMapUrl?: string | null
    note?: string | null
    status?: FamilyEventStatus | null
    calendarType?: CalendarType | null
    repeatType?: RepeatType | null
    reminderType?: ReminderEventType | null
}

export interface UpdateFamilyEventReq {
    eventName?: string | null
    eventTime?: string | null
    day?: string,
    month?: string,
    year?: string | null,
    calendarType?: CalendarType | null
    repeatType?: RepeatType | null
    reminderType?: ReminderEventType | null
    status?: FamilyEventStatus | string | null
    locationMapUrl?: string | null
    location?: string | null
    note?: string | null
}

export interface FamilyEventRes {
    familyEventId: number
    familyId: number
    createdByAccountId: number
    eventName: string
    eventTime?: string | null
    day?: string
    month?: string
    year?: string | null
    nextOccurrenceDate?: string | null
    status?: FamilyEventStatus | null
    calendarType?: CalendarType | null
    repeatType?: RepeatType | null
    reminderType?: ReminderEventType | null
    location?: string | null
    locationMapUrl?: string | null
    note?: string | null
    createdAt?: string
    updatedAt?: string
}

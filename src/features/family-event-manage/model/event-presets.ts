import type { Component } from 'vue'
import { Cake, Flame, Flower2, Gift, Moon, PartyPopper, Sprout, Users } from 'lucide-vue-next'
import { CALENDAR_TYPE, REPEAT_TYPE, type CalendarType, type RepeatType } from '@/shared/constants/type.constants'
import { t } from '@/shared/i18n'

/** Mẫu sự kiện thường gặp: bấm một lần là form đã điền sẵn tên, loại lịch và ngày. */
export interface EventPreset {
    key: string
    icon: Component
    label: () => string
    /** Tên điền sẵn; mẫu kết thúc bằng dấu cách để người dùng gõ tiếp tên người. */
    name: () => string
    calendarType: CalendarType
    repeatType: RepeatType
    day?: number
    month?: number
}

const { SOLAR, LUNAR } = CALENDAR_TYPE
const { NONE, YEARLY } = REPEAT_TYPE

const preset = (
    key: string,
    icon: Component,
    calendarType: CalendarType,
    repeatType: RepeatType,
    day?: number,
    month?: number,
    prefix = false,
): EventPreset => ({
    key,
    icon,
    calendarType,
    repeatType,
    day,
    month,
    label: () => t(`eventPresets.${key}`),
    name: () => (prefix ? `${t(`eventPresets.${key}`)} ` : t(`eventPresets.${key}`)),
})

export const EVENT_PRESETS: EventPreset[] = [
    preset('memorial', Flame, LUNAR, YEARLY, undefined, undefined, true),
    preset('birthday', Cake, SOLAR, YEARLY, undefined, undefined, true),
    preset('longevity', Gift, SOLAR, NONE, undefined, undefined, true),
    preset('clanMeeting', Users, SOLAR, NONE),
    preset('lunarNewYear', PartyPopper, LUNAR, YEARLY, 1, 1),
    preset('firstFullMoon', Moon, LUNAR, YEARLY, 15, 1),
    preset('graveSweeping', Sprout, SOLAR, YEARLY, 4, 4),
    preset('ghostFestival', Flower2, LUNAR, YEARLY, 15, 7),
]

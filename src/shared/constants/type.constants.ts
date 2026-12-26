// Khớp với TypeConstants và StatusConstants ở backend. Số đã dùng không được đổi nghĩa.

export const ACCOUNT_STATUS = {
    ACTIVE: 1,
    LOCKED: 2,
    DELETED: 3,
    PENDING: 4,
} as const
export type AccountStatus = (typeof ACCOUNT_STATUS)[keyof typeof ACCOUNT_STATUS]

export const FUND_TYPE = {
    INCOME: 1,
    EXPENSE: 2,
} as const
export type FundType = (typeof FUND_TYPE)[keyof typeof FUND_TYPE]

export const ACHIEVEMENT_TYPE = {
    EDUCATION: 1,
    AWARD: 2,
    CERTIFICATE: 3,
    TITLE: 4,
    OTHER: 5,
} as const
export type AchievementType = (typeof ACHIEVEMENT_TYPE)[keyof typeof ACHIEVEMENT_TYPE]

export const ARTICLE_CONTENT_FORMAT = {
    HTML: 1,
    MARKDOWN: 2,
} as const
export type ArticleContentFormat = (typeof ARTICLE_CONTENT_FORMAT)[keyof typeof ARTICLE_CONTENT_FORMAT]

export const ARTICLE_STATUS = {
    DRAFT: 1,
    PUBLISHED: 2,
    ARCHIVED: 3,
    HIDDEN: 4,
} as const
export type ArticleStatus = (typeof ARTICLE_STATUS)[keyof typeof ARTICLE_STATUS]

export const CALENDAR_TYPE = {
    SOLAR: 1,
    LUNAR: 2,
} as const
export type CalendarType = (typeof CALENDAR_TYPE)[keyof typeof CALENDAR_TYPE]

export const FAMILY_EVENT_STATUS = {
    ACTIVE: 1,
    INACTIVE: 2,
} as const
export type FamilyEventStatus = (typeof FAMILY_EVENT_STATUS)[keyof typeof FAMILY_EVENT_STATUS]

export const FAMILY_INVITATION_STATUS = {
    PENDING: 1,
    ACCEPTED: 2,
    DECLINED: 3,
    EXPIRED: 4,
    CANCELED: 5,
} as const
export type FamilyInvitationStatus = (typeof FAMILY_INVITATION_STATUS)[keyof typeof FAMILY_INVITATION_STATUS]

export const FAMILY_MEMBER_STATUS = {
    ACTIVE: 1,
    REMOVED: 2,
    LEFT: 3,
    BLOCKED: 4,
} as const
export type FamilyMemberStatus = (typeof FAMILY_MEMBER_STATUS)[keyof typeof FAMILY_MEMBER_STATUS]

export const FAMILY_POST_STATUS = {
    DRAFT: 1,
    PUBLISHED: 2,
    ARCHIVED: 3,
    HIDDEN: 4,
} as const
export type FamilyPostStatus = (typeof FAMILY_POST_STATUS)[keyof typeof FAMILY_POST_STATUS]

export const FAMILY_POST_TYPE = {
    ANNOUNCEMENT: 1,
    EVENT: 2,
    HISTORY: 3,
    ACHIEVEMENT: 4,
    OTHERS: 5,
} as const
export type FamilyPostType = (typeof FAMILY_POST_TYPE)[keyof typeof FAMILY_POST_TYPE]

export const FEEDBACK_STATUS = {
    PENDING: 1,
    PROCESSING: 2,
    RESOLVED: 3,
    REJECTED: 4,
} as const
export type FeedbackStatus = (typeof FEEDBACK_STATUS)[keyof typeof FEEDBACK_STATUS]

export const FEEDBACK_TYPE = {
    BUG_REPORT: 1,
    FEATURE_REQUEST: 2,
    UI_FEEDBACK: 3,
    OTHER: 4,
} as const
export type FeedbackType = (typeof FEEDBACK_TYPE)[keyof typeof FEEDBACK_TYPE]

export const GENDER = {
    MALE: 1,
    FEMALE: 2,
    OTHER: 3,
} as const
export type Gender = (typeof GENDER)[keyof typeof GENDER]

export const LIFE_STATUS = {
    ALIVE: 1,
    DECEASED: 2,
    UNKNOWN: 3,
} as const
export type LifeStatus = (typeof LIFE_STATUS)[keyof typeof LIFE_STATUS]

export const MEDIA_TYPE = {
    IMAGE: 1,
    VIDEO: 2,
    DOCUMENT: 3,
    LINK: 4,
    OTHER: 5,
} as const
export type MediaType = (typeof MEDIA_TYPE)[keyof typeof MEDIA_TYPE]

export const NOTIFICATION_TYPE = {
    FAMILY_INVITATION: 1,
    FAMILY_MEMBER_ADDED_OR_REJECT: 2,
    FAMILY_MEMBER_REMOVED: 3,
    FAMILY_MEMBER_ROLE_CHANGED: 4,
    FAMILY_EVENT_UPCOMING: 5,
    FAMILY_EVENT_TODAY: 6,
    FEEDBACK_USER: 7,
    SUBSCRIPTION_EXPIRES: 8,
    SUBSCRIPTION_EXPIRED: 9,
    FEEDBACK_ADMIN: 10,
    EMAIL_DELIVERY_FAILED: 11,
} as const
export type NotificationType = (typeof NOTIFICATION_TYPE)[keyof typeof NOTIFICATION_TYPE]

export const PAYMENT_PROVIDER = {
    VNPAY: 1,
} as const
export type PaymentProvider = (typeof PAYMENT_PROVIDER)[keyof typeof PAYMENT_PROVIDER]

export const PURCHASE_TYPE = {
    NEW: 1,
    RENEW: 2,
    UPGRADE: 3,
    DOWNGRADE: 4,
} as const
export type PurchaseType = (typeof PURCHASE_TYPE)[keyof typeof PURCHASE_TYPE]

export const RELATION_TYPE = {
    SPOUSE: 1,
    DIVORCED: 2,
    CONCUBINE: 3,
    CHILD: 4,
    ADOPTED_CHILD: 5,
    STEP_PARENT: 6,
} as const
export type RelationType = (typeof RELATION_TYPE)[keyof typeof RELATION_TYPE]

export const REMINDER_EVENT_TYPE = {
    DAY_1: 1,
    DAY_3: 2,
    DAY_7: 3,
    DAY_15: 4,
    MONTH_1: 5,
} as const
export type ReminderEventType = (typeof REMINDER_EVENT_TYPE)[keyof typeof REMINDER_EVENT_TYPE]

export const REPEAT_TYPE = {
    NONE: 1,
    YEARLY: 2,
    MONTHLY: 3,
} as const
export type RepeatType = (typeof REPEAT_TYPE)[keyof typeof REPEAT_TYPE]

export const ROLE_SCOPE_TYPE = {
    SYSTEM: 1,
    FAMILY: 2,
} as const
export type RoleScopeType = (typeof ROLE_SCOPE_TYPE)[keyof typeof ROLE_SCOPE_TYPE]

/** Lựa chọn "không nhắc hẹn" trên form; không gửi lên máy chủ. */
export const NO_REMINDER = 0

/** Tên hằng của một giá trị, dùng khi giao diện cần hiện mã (SYSTEM, ACTIVE...). */
export function enumName(constants: Record<string, number>, value: number | null | undefined): string {
    return Object.keys(constants).find((name) => constants[name] === value) ?? ''
}

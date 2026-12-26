/** Khớp với StatusConstants.Payment ở backend. */
export const PAYMENT_STATUS = {
    PENDING: 1,
    SUCCESS: 2,
    FAILED: 3,
    EXPIRED: 4,
    REFUNDED: 5,
} as const

export type PaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS]

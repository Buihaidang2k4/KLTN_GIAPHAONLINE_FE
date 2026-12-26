import type { PurchaseType } from '@/shared/constants/type.constants'

export interface PaymentCreateRes {
    paymentId: string
    paymentUrl: string
}

export type { PurchaseType } from '@/shared/constants/type.constants'

/** Báo giá trước khi thanh toán. */
export interface PurchaseQuote {
    purchaseType: PurchaseType
    price: number
    /** Giá trị gói cũ được quy đổi (chỉ khi nâng cấp). */
    credit: number
    amount: number
    startDate: string
    /** null là vĩnh viễn. */
    endDate: string | null
}

import type { PaymentStatus } from '@/shared/types/payment/status.constants'

export interface PaymentRes {
    paymentId: number;
    accountId: number;
    subscriptionPlanId: number;
    planName: string;
    familyId: number;
    familySubscriptionId: number;
    amount: number;
    currency: string;
    provider: string;
    providerTransactionId: string | null;
    merchantTransactionId: string;
    status: PaymentStatus;
    bankCode: string;
    bankTransactionNo: string | null;
    failureReason: string | null;
    paidAt: string | null;
    createdAt: string;
    updatedAt: string | null;
}

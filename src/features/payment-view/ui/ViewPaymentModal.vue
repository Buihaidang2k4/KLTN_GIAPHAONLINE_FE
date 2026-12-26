<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import { type PaymentRes } from '@/shared/types/payment/payment.types'
import { X, Receipt, Calendar, CreditCard, User, Landmark, ShieldCheck, AlertCircle } from 'lucide-vue-next'
import { formatMoney } from '@/shared/utils/format-money'
import { formatDate } from '@/shared/utils/format-date'
import { PAYMENT_STATUS, type PaymentStatus } from '@/shared/types/payment/status.constants'
import { t } from '@/shared/i18n'

defineProps<{
    show: boolean
    payment: PaymentRes | null
}>()

const emit = defineEmits<{
    close: []
}>()

const getStatusStyle = (status: PaymentStatus) => {
    switch (status) {
        case PAYMENT_STATUS.SUCCESS:
            return 'bg-emerald-50 text-emerald-700 border-emerald-200/50'
        case PAYMENT_STATUS.FAILED:
            return 'bg-rose-50 text-rose-700 border-rose-200/50'
        case PAYMENT_STATUS.PENDING:
            return 'bg-amber-50 text-amber-700 border-amber-200/50'
        case PAYMENT_STATUS.EXPIRED:
            return 'bg-slate-50 text-slate-600 border-slate-200/50'
        case PAYMENT_STATUS.REFUNDED:
            return 'bg-blue-50 text-blue-700 border-blue-200/50'
        default:
            return 'bg-slate-50 text-slate-600 border-slate-200/50'
    }
}

const getStatusLabel = (status: PaymentStatus) => {
    switch (status) {
        case PAYMENT_STATUS.SUCCESS:
            return t('notify.success')
        case PAYMENT_STATUS.FAILED:
            return t('common.failed')
        case PAYMENT_STATUS.PENDING:
            return t('common.processing')
        case PAYMENT_STATUS.EXPIRED:
            return t('viewPayment.expired')
        case PAYMENT_STATUS.REFUNDED:
            return t('common.refunded')
        default:
            return String(status)
    }
}
</script>

<template>
    <AppModal
        :open="show"
        :title="t('viewPayment.invoiceDetailsPaymentid', { paymentId: payment?.paymentId })"
        :icon="Receipt"
        @close="emit('close')"
    >
        <!-- Header Section -->

        <!-- Content -->
        <div class="space-y-5 text-sm text-slate-600">
            <div v-if="payment" class="space-y-4">
                <!-- Status & Money -->
                <div class="p-4 bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center space-y-2">
                    <div :class="['px-3 py-1 rounded-full text-xs font-black uppercase border flex items-center gap-1.5', getStatusStyle(payment.status)]">
                        <span class="w-1.5 h-1.5 rounded-full bg-current"></span>
                        {{ getStatusLabel(payment.status) }}
                    </div>
                    <div class="text-2xl font-black text-slate-800">
                        {{ formatMoney(payment.amount, payment.currency) }}
                    </div>
                    <p class="text-xs text-slate-400 font-medium">
                        {{ t('viewPayment.servicePlan') }} <span class="font-bold text-slate-700">{{ payment.planName }}</span>
                    </p>
                </div>

                <!-- Failure Reason if present -->
                <div v-if="payment.failureReason" class="p-3.5 bg-rose-50 text-rose-800 rounded-xl border border-rose-100/50 flex items-start gap-2.5">
                    <AlertCircle class="w-4 h-4 mt-0.5 shrink-0" />
                    <div>
                        <h4 class="text-xs font-black uppercase tracking-wider">{{ t('viewPayment.failureReason') }}</h4>
                        <p class="text-xs mt-0.5 font-medium">{{ payment.failureReason }}</p>
                    </div>
                </div>

                <!-- Transaction Details -->
                <div class="space-y-3">
                    <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">
                        {{ t('viewPayment.transactionInformation') }}
                    </h3>

                    <div class="grid grid-cols-2 gap-y-3.5 text-xs font-semibold">
                        <!-- Cổng thanh toán -->
                        <div>
                            <p class="text-slate-400">{{ t('common.method') }}</p>
                            <div class="flex items-center gap-1.5 text-slate-700 mt-0.5">
                                <CreditCard class="w-3.5 h-3.5 text-slate-400" />
                                {{ payment.provider }} ({{ payment.bankCode || 'N/A' }})
                            </div>
                        </div>

                        <!-- Ngày tạo -->
                        <div>
                            <p class="text-slate-400">{{ t('viewPayment.createdAt') }}</p>
                            <div class="flex items-center gap-1.5 text-slate-700 mt-0.5">
                                <Calendar class="w-3.5 h-3.5 text-slate-400" />
                                {{ formatDate(payment.createdAt) }}
                            </div>
                        </div>

                        <!-- Ngày thanh toán -->
                        <div v-if="payment.paidAt">
                            <p class="text-slate-400">{{ t('viewPayment.paidAt') }}</p>
                            <div class="flex items-center gap-1.5 text-slate-700 mt-0.5">
                                <ShieldCheck class="w-3.5 h-3.5 text-emerald-500" />
                                {{ formatDate(payment.paidAt) }}
                            </div>
                        </div>

                        <!-- Merchant Tx ID -->
                        <div class="col-span-2">
                            <p class="text-slate-400">{{ t('viewPayment.orderCodeMerchantTransactionId') }}</p>
                            <p class="font-mono text-slate-700 mt-0.5 select-all bg-slate-100/70 p-1.5 rounded border border-slate-200/50 break-all text-[11px]">
                                {{ payment.merchantTransactionId }}
                            </p>
                        </div>

                        <!-- Provider Tx ID -->
                        <div v-if="payment.providerTransactionId" class="col-span-2">
                            <p class="text-slate-400">{{ t('viewPayment.gatewayTransactionIdProviderTransaction') }}</p>
                            <p class="font-mono text-slate-700 mt-0.5 select-all bg-slate-100/70 p-1.5 rounded border border-slate-200/50 break-all text-[11px]">
                                {{ payment.providerTransactionId }}
                            </p>
                        </div>

                        <!-- Bank Tran No -->
                        <div v-if="payment.bankTransactionNo" class="col-span-2">
                            <p class="text-slate-400">{{ t('viewPayment.bankTransactionNo') }}</p>
                            <p class="font-mono text-slate-700 mt-0.5 select-all bg-slate-100/70 p-1.5 rounded border border-slate-200/50 break-all text-[11px]">
                                {{ payment.bankTransactionNo }}
                            </p>
                        </div>
                    </div>
                </div>

                <!-- System Relations -->
                <div class="space-y-3">
                    <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">
                        {{ t('viewPayment.systemInformation') }}
                    </h3>

                    <div class="grid grid-cols-2 gap-y-3.5 text-xs font-semibold">
                        <!-- Account ID -->
                        <div>
                            <p class="text-slate-400">{{ t('viewPayment.accountIdUser') }}</p>
                            <div class="flex items-center gap-1.5 text-slate-700 mt-0.5">
                                <User class="w-3.5 h-3.5 text-slate-400" />
                                ID: {{ payment.accountId }}
                            </div>
                        </div>

                        <!-- Family ID -->
                        <div>
                            <p class="text-slate-400">{{ t('viewPayment.familyId') }}</p>
                            <div class="flex items-center gap-1.5 text-slate-700 mt-0.5">
                                <Landmark class="w-3.5 h-3.5 text-slate-400" />
                                ID: {{ payment.familyId }}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Footer Section -->

        <template #footer>
            <div class="flex items-center justify-end gap-3">
                <AppButton :icon="X" variant="secondary" @click="emit('close')">
                    {{ t('common.close') }}
                </AppButton>
            </div>
        </template>
    </AppModal>
</template>

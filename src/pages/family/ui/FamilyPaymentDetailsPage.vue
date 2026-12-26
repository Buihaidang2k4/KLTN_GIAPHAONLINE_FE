<script setup lang="ts">
import AppButton from '@/shared/ui/AppButton.vue'
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ChevronLeft, Shield, CheckCircle2, Mail, Phone, MapPin, Wallet } from 'lucide-vue-next'
import { useMyInfoQuery } from '@/entities/user/api/useAccount'
import type { AccountDetailsRes } from '@/shared/types/account/account.types'
import { formatMoney } from '@/shared/utils/format-money'
import { useSubscriptionPlanQuery } from '@/entities/subscription/api/useSubscriptionPlan'
import { useCreateVnpayPaymentMutation, useVnpayQuoteQuery } from '@/entities/payment/api/useVnpay'
import { useFamilyStore } from '@/entities/family/model/useFamilyStore'
import { notify } from '@/shared/utils/notify'
import { t } from '@/shared/i18n'
import { PURCHASE_TYPE } from '@/shared/constants/type.constants'

// get param
const route = useRoute()
// redirect
const router = useRouter()

const familyStore = useFamilyStore();
const planId = computed(() => Number(route.params.planId));
const { data: subscriptionPlanData } = useSubscriptionPlanQuery(planId.value);
const { data: accountData } = useMyInfoQuery();
const { mutateAsync: createPaymentVnpayUrl, isPending: isPaying } = useCreateVnpayPaymentMutation();



// handle
const familyId = computed(() => familyStore.currentFamilyId);
// Số tiền và ngày hiệu lực do backend tính theo gói đang dùng
const { data: quoteData, isError: quoteFailed } = useVnpayQuoteQuery(familyId, planId);
const quote = computed(() => quoteData.value?.data);
const quoteNote = computed(() => {
    switch (quote.value?.purchaseType) {
        case PURCHASE_TYPE.RENEW: return t('familyPaymentDetails.renewalTheNewPeriodIs')
        case PURCHASE_TYPE.UPGRADE: return t('familyPaymentDetails.upgradeTakesEffectImmediatelyThe')
        case PURCHASE_TYPE.DOWNGRADE: return t('familyPaymentDetails.theNewPlanStartsWhen')
        default: return ''
    }
});
const safeSubscriptionPlan = computed(() => subscriptionPlanData.value?.data);
const safeAccount = computed<AccountDetailsRes>(() => {
    return accountData.value?.data ?? {} as AccountDetailsRes;
});

const invoice = computed(() => ({
    companyName: 'GiaPhaOnline',
    companySlogan: t('familyPaymentDetails.preservingRootsCarryingTheFamily'),
    companyEmail: 'contact@giaphaonline.com',
    companyAddress: t('familyPaymentDetails.vietnam'),
    companyPhone: '0123 456 789',

    customerName: safeAccount.value.fullName,
    customerEmail: safeAccount.value.email,
    customerPhone: safeAccount.value.phoneNumber,

    planName: safeSubscriptionPlan.value?.namePlan,
    planCode: safeSubscriptionPlan.value?.code,
    maxPerson: safeSubscriptionPlan.value?.maxPerson,
    maxAdmin: safeSubscriptionPlan.value?.maxAdmin,
    maxStorageMb: safeSubscriptionPlan.value?.maxStorageMb,
    durationMonth: safeSubscriptionPlan.value?.durationMonth,
    startDate: quote.value?.startDate ?? '---',
    endDate: quote.value ? (quote.value.endDate ?? t('familyPaymentDetails.lifetime')) : '---',

    amount: formatMoney(quote.value?.price ?? safeSubscriptionPlan.value?.price ?? 0),
    discount: formatMoney(quote.value ? Math.max(0, quote.value.price - quote.value.amount) : 0),
    total: formatMoney(quote.value?.amount ?? safeSubscriptionPlan.value?.price ?? 0),
    currency: safeSubscriptionPlan.value?.currency
}))


const handleBack = () => {
    router.push({ name: 'FamilyService' })
}


const handlePayment = async () => {
    if (isPaying.value) return

    if (!familyId.value) {
        notify.error(t('notify.info'), t('familyPaymentDetails.currentFamilyNotFound'))
        return
    }

    if (!planId.value) {
        notify.error(t('notify.info'), t('familyPaymentDetails.paymentPlanNotFound'))
        return
    }

    if (!quote.value) {
        notify.error(t('notify.info'), t('familyPaymentDetails.theAmountDueHasNot'))
        return
    }

    try {
        // NCB: mã ngân hàng demo VNPay sandbox — môi trường thật sẽ chọn ngân hàng trên cổng VNPay
        const res = await createPaymentVnpayUrl({
            familyId: familyId.value,
            subscriptionPlanId: planId.value,
            bankCode: "NCB"
        });

        if (res.data?.paymentUrl) {
            window.location.href = res.data.paymentUrl;
        } else {
            notify.error(t('notify.info'), t('familyPaymentDetails.noPaymentLinkWasReceived'))
        }
    } catch {
        notify.error(t('notify.info'), t('familyPaymentDetails.couldNotStartThePayment'))
    }
}

</script>

<template>
    <div class="service-details min-h-screen bg-surface p-3 sm:p-6 md:p-10">
        <div class="max-w-[1200px] mx-auto">

            <!-- Title -->
            <div class="mb-10">
                <AppButton :icon="ChevronLeft" variant="ghost" class="mb-4" @click="handleBack">
                    {{ t('familyPaymentDetails.backToServices') }}
                </AppButton>
                <h1 class="text-[32px] font-semibold text-ink leading-[40px] tracking-tight">
                    {{ t('familyPaymentDetails.paymentInformation') }}
                </h1>
                <div class="h-1 w-24 bg-accent-strong mt-2"></div>
            </div>

            <!-- Invoice Card -->
            <div
                class="invoice-card bg-white border border-ink/20 rounded-lg p-10 md:p-16 relative overflow-hidden shadow-sm">

                <!-- Decorative Corners -->
                <div
                    class="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 border-accent-strong opacity-30 rounded-tl-lg">
                </div>
                <div
                    class="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-accent-strong opacity-30 rounded-br-lg">
                </div>

                <!-- Card Header -->
                <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
                    <div class="flex items-center gap-4">
                        <div
                            class="w-24 h-24 rounded-2xl bg-gradient-to-br from-ink to-accent-strong flex items-center justify-center text-accent shadow-lg">
                            <Shield :size="48" />
                        </div>
                        <div>
                            <h2 class="text-[24px] font-medium text-ink leading-[32px]">
                                {{ invoice.companyName }}
                            </h2>
                            <p class="text-sm text-ink-muted italic mt-0.5">{{ invoice.companySlogan }}</p>
                        </div>
                    </div>
                    <div class="text-right">
                        <p class="text-xs font-semibold text-ink-muted uppercase tracking-[0.05em] mb-1">{{ t('familyDashboard.startDate') }}
                        </p>
                        <p class="text-xl font-medium text-ink">{{ invoice.startDate }}</p>
                    </div>
                </div>

                <!-- Info Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-10 mb-16">
                    <!-- Provider -->
                    <div class="space-y-3">
                        <h3
                            class="text-xs font-semibold text-accent-strong uppercase tracking-[0.05em] border-b border-line pb-2">
                            {{ t('familyPaymentDetails.serviceProvider') }}
                        </h3>
                        <div class="space-y-2">
                            <p class="font-bold text-ink text-base">{{ t('familyPaymentDetails.giaphaonlineCompany') }}</p>
                            <p class="text-ink-muted text-sm flex items-center gap-2">
                                <Mail :size="14" class="text-accent-strong/50 shrink-0" />
                                Email: {{ invoice.companyEmail }}
                            </p>
                            <p class="text-ink-muted text-sm flex items-center gap-2">
                                <MapPin :size="14" class="text-accent-strong/50 shrink-0" />
                                {{ invoice.companyAddress }}
                            </p>
                            <p class="text-ink-muted text-sm flex items-center gap-2">
                                <Phone :size="14" class="text-accent-strong/50 shrink-0" />
                                {{ t('familyPaymentDetails.phoneCompanyphone', { companyPhone: invoice.companyPhone }) }}
                            </p>
                        </div>
                    </div>

                    <!-- Customer -->
                    <div class="space-y-3">
                        <h3
                            class="text-xs font-semibold text-accent-strong uppercase tracking-[0.05em] border-b border-line pb-2">
                            {{ t('familyPaymentDetails.customerInformation') }}
                        </h3>
                        <div class="space-y-2">
                            <p class="font-bold text-ink text-base">{{ t('familyPaymentDetails.fullNameCustomername', { customerName: invoice.customerName }) }}</p>
                            <p class="text-ink-muted text-sm flex items-center gap-2">
                                Email: {{ invoice.customerEmail }}
                            </p>
                            <p class="text-ink-muted text-sm flex items-center gap-2">
                                {{ t('familyPaymentDetails.phoneCustomerphone', { customerPhone: invoice.customerPhone }) }}
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Order Table -->
                <div class="overflow-x-auto mb-10">
                    <table v-stack-table class="w-full border-collapse">
                        <thead>
                            <tr class="bg-surface-muted border-t-2 border-b-2 border-ink/20">
                                <th
                                    class="px-4 py-3 text-left text-xs font-semibold text-ink uppercase tracking-[0.05em]">
                                    {{ t('familyPaymentDetails.serviceUpgrade') }}</th>
                                <th
                                    class="px-4 py-3 text-center text-xs font-semibold text-ink uppercase tracking-[0.05em]">
                                    {{ t('common.time') }}</th>
                                <th
                                    class="px-4 py-3 text-right text-xs font-semibold text-ink uppercase tracking-[0.05em]">
                                    {{ t('familyPaymentDetails.upgradeFee') }}</th>
                                <th
                                    class="px-4 py-3 text-right text-xs font-semibold text-ink uppercase tracking-[0.05em]">
                                    {{ t('familyPaymentDetails.discount') }}</th>
                                <th
                                    class="px-4 py-3 text-right text-xs font-semibold text-ink uppercase tracking-[0.05em]">
                                    {{ t('familyPaymentDetails.total') }}</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr class="border-b border-line/30 hover:bg-surface-muted transition-colors">
                                <td class="px-4 py-6 align-top">
                                    <p class="text-xl font-bold text-ink mb-2">{{ invoice.planName }}
                                    </p>
                                    <ul class="text-ink-muted text-sm space-y-1.5">
                                        <li class="flex items-center gap-2">
                                            <CheckCircle2 :size="14" class="text-accent-strong/60" />
                                            {{ t('familyPaymentDetails.maxpersonMembers', { maxPerson: invoice.maxPerson }) }}
                                        </li>
                                        <li class="flex items-center gap-2">
                                            <CheckCircle2 :size="14" class="text-accent-strong/60" />
                                            {{ t('familyPaymentDetails.maxadminAdministrators', { maxAdmin: invoice.maxAdmin }) }}
                                        </li>
                                        <li class="flex items-center gap-2">
                                            <CheckCircle2 :size="14" class="text-accent-strong/60" />
                                            {{ t('familyPaymentDetails.valueGbOfStorage', { value: ((invoice.maxStorageMb ?? 0) / 1024).toFixed(0) }) }}
                                        </li>
                                    </ul>
                                </td>
                                <td class="px-4 py-6 align-top text-center text-ink-muted text-base italic">
                                    {{ invoice.startDate }} –<br />{{ invoice.endDate }}
                                </td>
                                <td class="px-4 py-6 align-top text-right">
                                    <span class="text-xl text-ink-muted">{{ invoice.amount }}</span>
                                </td>
                                <td class="px-4 py-6 align-top text-right">
                                    <span class="text-xl text-ink-muted">{{ invoice.discount }}</span>
                                </td>
                                <td class="px-4 py-6 align-top text-right">
                                    <span class="text-[24px] font-bold text-ink">
                                        {{ invoice.total }} {{ invoice.currency }}
                                    </span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <p v-if="quoteNote" class="text-sm font-semibold text-ink">{{ quoteNote }}</p>
                <p v-else-if="quoteFailed" class="text-sm font-semibold text-rose-700">
                    {{ t('familyPaymentDetails.thisPlanCannotBePurchased') }}
                </p>

                <!-- Footer: Note + CTA -->
                <div
                    class="flex flex-col md:flex-row justify-between items-center gap-6 border-t border-line pt-10 mt-6">
                    <p class="text-ink-muted text-sm italic max-w-md text-center md:text-left">
                        <span class="font-bold text-ink not-italic">{{ t('familyPaymentDetails.note') }}</span>
                        {{ t('familyPaymentDetails.youWillBeRedirectedTo') }}
                    </p>
                    <AppButton :icon="Wallet" size="lg" block :loading="isPaying" :disabled="!quote" @click="handlePayment">
                        {{ t('familyPaymentDetails.proceedToPayment') }}
                    </AppButton>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>



/* Scrollbar styling for table */
.overflow-x-auto::-webkit-scrollbar {
    height: 6px;
}

.overflow-x-auto::-webkit-scrollbar-track {
    background: transparent;
}

.overflow-x-auto::-webkit-scrollbar-thumb {
    background: #d4c3b8;
    border-radius: 10px;
}
</style>

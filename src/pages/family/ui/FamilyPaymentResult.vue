<script setup lang="ts">
import AppButton from '@/shared/ui/AppButton.vue'
import { useRouter, useRoute } from 'vue-router'
import { CheckCircle, XCircle, Clock, AlertCircle, LayoutDashboard, Sparkles, TreeDeciduous, ScrollText } from 'lucide-vue-next'
import { computed } from 'vue'
import { usePaymentByTransactionIdQuery } from '@/entities/payment/api/usePayments'
import { formatMoney } from '@/shared/utils/format-money'
import { PAYMENT_STATUS } from '@/shared/types/payment/status.constants'
import { t } from '@/shared/i18n'

const router = useRouter()
const route = useRoute()

const transactionId = computed(() => {
  const value = route.query.transactionId
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
})

const { data: paymentResultData, isLoading } = usePaymentByTransactionIdQuery(transactionId)
const safePaymentResultData = computed(() => paymentResultData.value?.data || null)

// Trạng thái thật lấy từ API: tham số trên URL có thể bị gõ tay
const view = computed(() => {
  if (isLoading.value) return 'processing'
  switch (safePaymentResultData.value?.status) {
    case PAYMENT_STATUS.SUCCESS: return 'success'
    case PAYMENT_STATUS.PENDING: return 'processing'
    case PAYMENT_STATUS.FAILED:
    case PAYMENT_STATUS.EXPIRED:
    case PAYMENT_STATUS.REFUNDED: return 'failed'
    default: return 'unknown'
  }
})

const statusText = computed(() => ({
  success: { label: t('familyPaymentResult.completed'), color: 'text-emerald-700' },
  processing: { label: t('familyPaymentResult.awaitingConfirmation'), color: 'text-amber-600' },
  failed: { label: t('familyPaymentResult.transactionError'), color: 'text-rose-600' },
  unknown: { label: t('viewFeedback.notSpecified'), color: 'text-ink-muted' }
})[view.value])

const goDashboard = () => {
  router.push({ name: 'FamilyService' })
}
</script>

<template>
  <main class="payment-result-wrapper min-h-screen flex items-center justify-center p-4 overflow-hidden relative">
    <div class="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-accent-soft opacity-20 blur-[120px] rounded-full"></div>
    <div class="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-accent opacity-20 blur-[120px] rounded-full">
    </div>

    <TreeDeciduous
      class="absolute top-[15%] left-[10%] w-16 h-16 text-accent-strong opacity-10 rotate-[-15deg] hidden md:block" />
    <Sparkles
      class="absolute top-[20%] right-[15%] w-12 h-12 text-accent-strong opacity-10 rotate-[20deg] hidden md:block" />
    <ScrollText
      class="absolute bottom-[20%] left-[15%] w-14 h-14 text-accent-strong opacity-10 rotate-[10deg] hidden md:block" />
    <TreeDeciduous
      class="absolute bottom-[15%] right-[10%] w-20 h-20 text-accent-strong opacity-10 rotate-[15deg] hidden md:block" />

    <div class="max-w-xl w-full z-10">
      <div class="bg-white double-border p-6 md:p-10 relative shadow-[0_20px_50px_rgba(58,37,18,0.15)]">
        <div class="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-accent-strong opacity-50"></div>
        <div class="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-accent-strong opacity-50"></div>
        <div class="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-accent-strong opacity-50"></div>
        <div class="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-accent-strong opacity-50"></div>

        <div v-if="view === 'success'" class="text-center mb-8">
          <div
            class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-accent-soft border-2 border-accent-strong mb-4 relative">
            <div class="absolute inset-0 rounded-full animate-ping bg-accent-soft opacity-20"></div>
            <CheckCircle class="w-10 h-10 text-accent-strong relative z-10" />
          </div>
          <h1 class="text-2xl md:text-3xl text-ink mb-2 font-bold">{{ t('familyPaymentResult.paymentSuccessful') }}</h1>
          <p class="text-base text-ink-muted max-w-md mx-auto italic font-medium">
            {{ t('familyPaymentResult.thankYouForHelpingPreserve') }}
          </p>
          <!-- Đã thu tiền nhưng không kích hoạt được gói -->
          <p v-if="safePaymentResultData?.failureReason" class="mt-3 text-sm font-bold text-rose-700">
            {{ t('familyPaymentResult.failurereasonPleaseContactGiaphaonline', { failureReason: safePaymentResultData.failureReason }) }}
          </p>
        </div>

        <div v-else-if="view === 'processing'" class="text-center mb-8">
          <div
            class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-50 border-2 border-amber-600 mb-4">
            <Clock class="w-10 h-10 text-amber-600 animate-pulse" />
          </div>
          <h1 class="text-2xl md:text-3xl text-ink mb-2 font-bold">{{ t('familyPaymentResult.awaitingConfirmation') }}</h1>
          <p class="text-sm text-ink-muted max-w-md mx-auto font-medium">
            {{ t('familyPaymentResult.weAreWaitingForVnpay') }}
          </p>
        </div>

        <div v-else-if="view === 'unknown'" class="text-center mb-8">
          <div
            class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-surface-muted border-2 border-line mb-4">
            <AlertCircle class="w-10 h-10 text-ink-muted" />
          </div>
          <h1 class="text-2xl md:text-3xl text-ink mb-2 font-bold">{{ t('familyPaymentResult.couldNotGetTheTransaction') }}</h1>
          <p class="text-sm text-ink-muted max-w-md mx-auto font-medium">
            {{ t('familyPaymentResult.pleaseCheckAgainInYour') }}
          </p>
        </div>

        <div v-else class="text-center mb-8">
          <div
            class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-rose-100 border-2 border-rose-700 mb-4 relative">
            <div class="absolute inset-0 rounded-full animate-ping bg-rose-200 opacity-30"></div>
            <XCircle class="w-10 h-10 text-rose-700 relative z-10" />
          </div>
          <h1 class="text-2xl md:text-3xl text-rose-900 mb-2 font-bold">{{ t('familyPaymentResult.paymentFailed') }}</h1>
          <p class="text-sm text-slate-500 max-w-md mx-auto font-medium">
            {{ t('familyPaymentResult.theTransactionWasUnsuccessfulOr') }}
          </p>
        </div>

        <div class="bg-surface-muted border border-line p-5 mb-8 relative group">
          <div
            class="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-surface-muted px-4 text-accent-strong text-[10px] font-bold uppercase tracking-widest border border-line">
            {{ t('familyPaymentResult.receiptDetails') }}
          </div>
          <ul class="space-y-3 mt-1">
            <li class="flex justify-between border-b border-line pb-2 border-dashed">
              <span class="text-ink-muted text-sm">{{ t('familyPaymentResult.transactionCode') }}</span>
              <span class="text-lg text-ink font-bold">
                {{ safePaymentResultData?.merchantTransactionId || transactionId || 'N/A' }}
              </span>
            </li>
            <li class="flex justify-between border-b border-line pb-2 border-dashed">
              <span class="text-ink-muted text-sm">{{ t('familyPaymentResult.service') }}</span>
              <span class="text-ink font-medium text-sm">{{ safePaymentResultData?.planName || t('nav.pricing') }}</span>
            </li>
            <li v-if="safePaymentResultData?.amount"
              class="flex justify-between border-b border-line pb-2 border-dashed">
              <span class="text-ink-muted text-sm">{{ t('common.amount') }}</span>
              <span class="text-xl text-ink font-bold">{{ formatMoney(safePaymentResultData?.amount) }}</span>
            </li>
            <li class="flex justify-between pt-1">
              <span class="text-ink-muted text-sm">{{ t('common.status2') }}</span>
              <span :class="statusText.color" class="font-bold text-sm">
                {{ statusText.label }}
              </span>
            </li>
          </ul>
        </div>

        <div class="flex flex-col sm:flex-row gap-3 justify-center">
          <AppButton :icon="LayoutDashboard" class="w-full sm:w-auto" @click="goDashboard">
              {{ t('familyPaymentResult.backToDashboard') }}
          </AppButton>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.payment-result-wrapper {
  background-color: #fcf9ef;
  background-image: url('data:image/svg+xml;utf8,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><filter id="noiseFilter"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(%23noiseFilter)" opacity="0.05"/></svg>');
}

.double-border {
  border: 2px solid #5d4201;
  position: relative;
}

.double-border::after {
  content: '';
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  bottom: 4px;
  border: 1px solid #775a19;
  pointer-events: none;
}

</style>
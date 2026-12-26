<script setup lang="ts">
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { computed, ref, watch } from 'vue'
import { Search, Download, CheckCircle2, Clock, ArrowUpRight, CreditCard, RefreshCcw, Eye } from 'lucide-vue-next'
import AppPagination from '@/shared/ui/AppPagination.vue'
import { usePagination } from '@/shared/composables/common/usePagination'
import { usePaymentsQuery } from '@/entities/payment/api/usePayments'
import ViewPaymentModal from '@/features/payment-view/ui/ViewPaymentModal.vue'
import ExcelJS from 'exceljs'
import { PAYMENT_STATUS, type PaymentStatus } from '@/shared/types/payment/status.constants'
import { t, localeTag } from '@/shared/i18n'

const searchQuery = ref('')
const selectedStatus = ref<'all' | PaymentStatus>('all')

const selectedPayment = ref<any>(null)
const showDetailModal = ref(false)

const openDetail = (payment: any) => {
  selectedPayment.value = payment
  showDetailModal.value = true
}

const {
  pagination,
  currentPage,
  hasNextPage,
  hasPrevPage,
  nextPage,
  prevPage,
  setTotalPages
} = usePagination(10, 0)

const paymentParams = computed(() => ({
  page: pagination.page,
  size: pagination.size,
  sort: 'createdAt,desc'
}))

const { data: paymentsData, isLoading } = usePaymentsQuery(paymentParams)

const pageData = computed(() => paymentsData.value?.data)
const payments = computed(() => pageData.value?.items ?? [])

const filteredPayments = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase()
  const status = selectedStatus.value

  return payments.value.filter(payment => {
    const matchesKeyword = !keyword
      || payment.merchantTransactionId.toLowerCase().includes(keyword)
      || payment.bankCode?.toLowerCase().includes(keyword)
      || getStatusLabel(payment.status).toLowerCase().includes(keyword)
      || payment.planName?.toLowerCase().includes(keyword)

    const matchesStatus = status === 'all' || payment.status === status

    return matchesKeyword && matchesStatus
  })
})

watch(
  () => pageData.value?.totalPages,
  totalPages => setTotalPages(totalPages ?? 1),
  { immediate: true }
)

const totalAmount = computed(() =>
  payments.value
    .filter(payment => payment.status === PAYMENT_STATUS.SUCCESS)
    .reduce((sum, payment) => sum + payment.amount, 0)
)

const stats = computed(() => [
  { label: t('dashboardTransactions.totalRevenue'), value: formatCurrency(totalAmount.value), icon: ArrowUpRight, color: 'text-green-600', bg: 'bg-green-50' },
  { label: t('dashboardTransactions.totalTransactions'), value: String(pageData.value?.totalElements ?? 0), icon: CheckCircle2, color: 'text-blue-600', bg: 'bg-blue-50' },
  { label: t('dashboardTransactions.awaitingProcessing'), value: String(payments.value.filter(payment => payment.status === PAYMENT_STATUS.PENDING).length), icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
  { label: t('dashboardTransactions.refunds'), value: String(payments.value.filter(payment => payment.status === PAYMENT_STATUS.REFUNDED).length), icon: RefreshCcw, color: 'text-red-600', bg: 'bg-red-50' },
])

const getStatusStyle = (status: PaymentStatus) => {
  switch (status) {
    case PAYMENT_STATUS.SUCCESS: return 'bg-green-50 text-green-700 border-green-200'
    case PAYMENT_STATUS.FAILED: return 'bg-red-50 text-red-700 border-red-200'
    case PAYMENT_STATUS.PENDING: return 'bg-amber-50 text-amber-700 border-amber-200'
    case PAYMENT_STATUS.EXPIRED: return 'bg-slate-50 text-slate-700 border-slate-200'
    case PAYMENT_STATUS.REFUNDED: return 'bg-slate-50 text-slate-700 border-slate-200'
    default: return 'bg-gray-50 text-gray-700 border-gray-200'
  }
}

const getStatusLabel = (status: PaymentStatus) => {
  switch (status) {
    case PAYMENT_STATUS.SUCCESS: return t('notify.success')
    case PAYMENT_STATUS.FAILED: return t('common.failed')
    case PAYMENT_STATUS.PENDING: return t('common.pending')
    case PAYMENT_STATUS.EXPIRED: return t('common.expired')
    case PAYMENT_STATUS.REFUNDED: return t('common.refunded')
    default: return String(status)
  }
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat(localeTag(), { style: 'currency', currency: 'VND' }).format(amount)
}

const formatDateTime = (value: string) => {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return { date: value, time: '' }
  }

  return {
    date: date.toLocaleDateString(localeTag()),
    time: date.toLocaleTimeString(localeTag(), { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  }
}

/** Xuất danh sách giao dịch đang lọc ra file Excel có phần tổng hợp và định dạng theo trạng thái. */
const handleExport = async () => {
  const dataToExport = filteredPayments.value.length > 0 ? filteredPayments.value : payments.value
  const now = new Date()
  const dateStr = now.toLocaleDateString(localeTag())
  const timeStr = now.toLocaleTimeString(localeTag())
  const fileName = `Bao_cao_giao_dich_${now.toISOString().slice(0, 10)}.xlsx`

  const successCount = dataToExport.filter(p => p.status === PAYMENT_STATUS.SUCCESS).length
  const pendingCount = dataToExport.filter(p => p.status === PAYMENT_STATUS.PENDING).length
  const failedCount = dataToExport.filter(p => p.status === PAYMENT_STATUS.FAILED || p.status === PAYMENT_STATUS.EXPIRED).length
  const refundedCount = dataToExport.filter(p => p.status === PAYMENT_STATUS.REFUNDED).length
  const totalRevenue = dataToExport.filter(p => p.status === PAYMENT_STATUS.SUCCESS).reduce((s, p) => s + p.amount, 0)

  const wb = new ExcelJS.Workbook()
  wb.creator = t('dashboardTransactions.giaPhaOnline')
  const ws = wb.addWorksheet(t('familyPaymentHistory.transaction'))

  // ── Độ rộng cột ───────────
  ws.columns = [
    { width: 20 },  // STT
    { width: 30 }, // Mã giao dịch
    { width: 26 }, // Gói dịch vụ
    { width: 20 }, // Số tiền
    { width: 10 }, // Tiền tệ
    { width: 14 }, // Ngân hàng
    { width: 14 }, // Nhà cung cấp
    { width: 16 }, // Trạng thái
    { width: 32 }, // Mã GD nhà cung cấp
    { width: 24 }, // Thời gian thanh toán
    { width: 24 }, // Ngày tạo
  ]

  // ── Helper styles ─────────────────────────────────────────────
  const headerFill: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } }
  const evenFill: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } }
  const oddFill: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } }
  const titleFill: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEF2FF' } }
  const summaryFill: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } }

  const thinBorder: Partial<ExcelJS.Borders> = {
    top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  }
  const mediumBorder: Partial<ExcelJS.Borders> = {
    top: { style: 'medium', color: { argb: 'FF1E293B' } },
    bottom: { style: 'medium', color: { argb: 'FF1E293B' } },
    left: { style: 'medium', color: { argb: 'FF1E293B' } },
    right: { style: 'medium', color: { argb: 'FF1E293B' } },
  }

  const applyToRow = (row: ExcelJS.Row, fill: ExcelJS.Fill, fontColor: string, bold: boolean, border: Partial<ExcelJS.Borders>) => {
    row.eachCell({ includeEmpty: true }, (cell, colIdx) => {
      if (colIdx > 11) return
      cell.fill = fill
      cell.font = { name: 'Arial', size: 10, bold, color: { argb: fontColor } }
      cell.border = border
      cell.alignment = {
        vertical: 'middle',
        horizontal: colIdx === 4 ? 'right' : colIdx === 1 ? 'center' : 'left',
        wrapText: false
      }
    })
  }

  // ── Dòng 1: Tiêu đề lớn ──────────────────────────────────────
  ws.mergeCells('A1:K1')
  const titleRow = ws.getRow(1)
  titleRow.height = 40
  const titleCell = ws.getCell('A1')
  titleCell.value = t('dashboardTransactions.giaPhaOnlineTransactionReport')
  titleCell.font = { name: 'Arial', size: 18, bold: true, color: { argb: 'FF1E293B' } }
  titleCell.fill = titleFill
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' }

  // ── Dòng 2: Trống ─────────────────────────────────────────────
  ws.addRow([])

  // ── Dòng 3-4: Meta info ───────────────────────────────────────
  const metaStyle = { font: { name: 'Arial', size: 10, color: { argb: 'FF475569' } } }
  const r3 = ws.addRow([t('dashboardTransactions.exportDate'), t('dashboardTransactions.datestrAtTimestr', { dateStr, timeStr })])
  r3.getCell(1).font = { ...metaStyle.font, bold: true }
  r3.getCell(2).font = metaStyle.font

  const r4 = ws.addRow([t('dashboardTransactions.exportedBy'), t('dashboardTransactions.systemAdministrator')])
  r4.getCell(1).font = { ...metaStyle.font, bold: true }
  r4.getCell(2).font = metaStyle.font

  // ── Dòng 5: Trống ─────────────────────────────────────────────
  ws.addRow([])

  // ── Dòng 6: TÓM TẮT ──────────────────────────────────────────
  ws.mergeCells('A6:K6')
  const summaryTitle = ws.getCell('A6')
  summaryTitle.value = t('dashboardTransactions.reportSummary')
  summaryTitle.font = { name: 'Arial', size: 12, bold: true, color: { argb: 'FF4F46E5' } }
  summaryTitle.fill = summaryFill
  ws.getRow(6).height = 24

  // ── Dòng 7-12: Summary rows ───────────────────────────────────
  const summaryRows = [
    [t('dashboardTransactions.totalTransactions2'), dataToExport.length],
    [t('dashboardTransactions.successful'), successCount],
    [t('dashboardTransactions.pending2'), pendingCount],
    [t('dashboardTransactions.failedExpired'), failedCount],
    [t('dashboardTransactions.refunded'), refundedCount],
    [t('dashboardTransactions.totalActualRevenue'), formatCurrency(totalRevenue)],
  ]
  summaryRows.forEach(([label, val]) => {
    const row = ws.addRow([label, val])
    row.getCell(1).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF475569' } }
    row.getCell(2).font = { name: 'Arial', size: 10, color: { argb: 'FF1E293B' } }
    row.getCell(2).alignment = { horizontal: 'left' }
  })

  // ── Dòng 13: Trống ────────────────────────────────────────────
  ws.addRow([])

  // ── Dòng 14: Header bảng ─────────────────────────────────────
  const headerRow = ws.addRow([
    'STT', t('familyPaymentResult.transactionCode'), t('nav.pricing'), t('dashboardTransactions.amountVnd'), t('dashboardTransactions.currency'),
    t('dashboardTransactions.bank'), t('dashboardTransactions.provider'), t('common.status2'), t('dashboardTransactions.providerTransactionId'),
    t('viewPayment.paidAt'), t('common.createdOn')
  ])
  headerRow.height = 30
  applyToRow(headerRow, headerFill, 'FFFFFFFF', true, mediumBorder)

  // ── Dòng data ─────────────────────────────────────────────────
  dataToExport.forEach((p, i) => {
    const row = ws.addRow([
      i + 1,
      p.merchantTransactionId,
      p.planName,
      p.amount,
      p.currency,
      p.bankCode || '---',
      p.provider,
      getStatusLabel(p.status),
      p.providerTransactionId || '---',
      p.paidAt ? new Date(p.paidAt).toLocaleString(localeTag()) : '---',
      new Date(p.createdAt).toLocaleString(localeTag())
    ])
    row.height = 22
    const fill = i % 2 === 0 ? evenFill : oddFill
    applyToRow(row, fill, 'FF1E293B', false, thinBorder)

    // Format số tiền
    row.getCell(4).numFmt = '#,##0'
  })

  // ── Xuất file ───
  const buffer = await wb.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="min-h-screen bg-slate-100 p-4 md:p-8 ">
    <div class="max-w-7xl mx-auto">

      <!-- Header Area -->
      <PageHeader
          :title="t('dashboardTransactions.vnpayTransactionHistory')"
          :description="t('dashboardTransactions.trackAndReconcilePaymentsMade')"
          :icon="CreditCard"
          class="mb-8"
      >
          <template #actions>
              <div class="flex items-center gap-3">
                <AppButton :icon="Download" variant="secondary" @click="handleExport">
                    {{ t('dashboardTransactions.exportExcel') }}
                </AppButton>
              </div>
          </template>
      </PageHeader>

      <!-- Quick Stats -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div v-for="stat in stats" :key="stat.label" class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{{ stat.label }}</p>
              <h3 class="text-xl font-black text-slate-800">{{ stat.value }}</h3>
            </div>
            <div :class="['p-2 rounded-xl', stat.bg]">
              <component :is="stat.icon" :class="stat.color" :size="20" />
            </div>
          </div>
        </div>
      </div>

      <!-- Main Table Card -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

        <!-- Filter Header -->
        <div
          class="p-4 border-b border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between bg-white">
          <div class="relative w-full md:w-96">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" :size="18" />
            <input v-model="searchQuery" type="text" :placeholder="t('dashboardTransactions.searchByTransactionCodeMethod')"
              class="app-control w-full pl-10" />
          </div>

          <div class="flex items-center gap-3 w-full md:w-auto">
            <select v-model="selectedStatus"
              class="app-control flex-1 md:w-40">
              <option value="all">{{ t('common.allStatuses') }}</option>
              <option :value="PAYMENT_STATUS.SUCCESS">{{ t('notify.success') }}</option>
              <option :value="PAYMENT_STATUS.PENDING">{{ t('dashboardTransactions.pending') }}</option>
              <option :value="PAYMENT_STATUS.FAILED">{{ t('common.failed') }}</option>
              <option :value="PAYMENT_STATUS.EXPIRED">{{ t('common.expired') }}</option>
              <option :value="PAYMENT_STATUS.REFUNDED">{{ t('common.refunded') }}</option>
            </select>
          </div>
        </div>

        <!-- Table -->
        <div class="overflow-x-auto">
          <table v-stack-table class="w-full text-left">
            <thead>
              <tr class="bg-slate-50/50">
                <th class="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">{{ t('common.time') }}</th>
                <th class="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">{{ t('familyPaymentHistory.transaction') }}</th>
                <th class="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">{{ t('nav.pricing') }}</th>
                <th class="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">{{ t('common.amount') }}</th>
                <th class="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">{{ t('common.method') }}</th>
                <th class="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">{{ t('common.status2') }}</th>
                <th class="px-6 py-4 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">{{ t('common.action') }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-if="isLoading">
                <td colspan="7" class="px-6 py-10 text-center text-sm font-bold text-slate-400">{{ t('dashboardTransactions.loadingTransactions') }}
                </td>
              </tr>
              <tr v-else-if="filteredPayments.length === 0">
                <td colspan="7" class="px-6 py-10 text-center text-sm font-bold text-slate-400">{{ t('familyPaymentHistory.noTransactionsFound') }}
                </td>
              </tr>
              <template v-else>
                <tr v-for="payment in filteredPayments" :key="payment.paymentId"
                  class="hover:bg-slate-50/50 transition-colors">
                  <td class="px-6 py-4">
                    <div class="text-sm font-medium text-slate-700">{{ formatDateTime(payment.createdAt).date }}</div>
                    <div class="text-[11px] text-slate-400 font-bold">{{ formatDateTime(payment.createdAt).time }}</div>
                  </td>
                  <td class="px-6 py-4">
                    <span
                      class="text-xs font-mono font-bold text-brand bg-brand-soft px-2 py-1 rounded">{{ payment.merchantTransactionId }}</span>
                  </td>
                  <td class="px-6 py-4">
                    <div class="text-sm font-bold text-slate-800">{{ payment.planName }}</div>
                    <div class="text-xs text-slate-400 truncate max-w-45">Family #{{ payment.familyId }} · Account #{{
                      payment.accountId }}</div>
                  </td>
                  <td class="px-6 py-4">
                    <div class="text-sm font-black text-slate-800">{{ formatCurrency(payment.amount) }}</div>
                  </td>
                  <td class="px-6 py-4 text-center">
                    <span
                      class="inline-block px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-black rounded uppercase border border-slate-200">
                      {{ payment.bankCode || '---' }}
                    </span>
                  </td>
                  <td class="px-6 py-4">
                    <div
                      :class="['px-2.5 py-1 rounded-full text-[11px] font-bold border inline-flex items-center gap-1.5', getStatusStyle(payment.status)]">
                      <span class="w-1.5 h-1.5 rounded-full bg-current"></span>
                      {{ getStatusLabel(payment.status) }}
                    </div>
                  </td>
                  <td class="px-6 py-4 text-right">
                    <div class="flex items-center justify-end gap-2">
                      <AppIconButton :icon="Eye" :label="t('dashboardTransactions.viewDetails')" variant="brand" size="sm" @click="openDetail(payment)" />
                    </div>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>

      </div>

      <AppPagination :page="currentPage" :total-pages="pagination.totalPages" :has-next="hasNextPage"
        :has-prev="hasPrevPage" @next="nextPage" @prev="prevPage" />

      <!-- View transaction details modal -->
      <ViewPaymentModal :show="showDetailModal" :payment="selectedPayment" @close="showDetailModal = false" />

    </div>
  </div>
</template>

<style scoped>


/* Custom scrollbar */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 10px;
}

::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>

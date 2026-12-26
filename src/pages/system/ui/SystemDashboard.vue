<script setup lang="ts">
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppSegmented from '@/shared/ui/AppSegmented.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import { ref, computed } from 'vue'
import { useDashboardSystemQuery } from '@/entities/dashboard/api/useDashboard'
import { LayoutDashboard, Users, TrendingUp, TrendingDown, CreditCard, UserCheck, ShieldAlert, LineChart, GitFork, HeartHandshake, Package, Landmark, RefreshCw, Banknote, LayoutGrid } from 'lucide-vue-next'
import { formatMoney } from '@/shared/utils/format-money'
import GrowthChartSystem from '@/widgets/dashboard-charts/ui/GrowthChartSystem.vue'
import { t } from '@/shared/i18n'

const { data: responseData, isPending: isLoading, refetch } = useDashboardSystemQuery();

// Active tab for chart visualization
const activeTab = ref<'both' | 'revenue' | 'accounts'>('both')

// Safe Dashboard stats extractor
const stats = computed(() => {
  const data = responseData.value?.data
  return {
    totalAccounts: data?.totalAccounts ?? 0,
    totalAccountsActive: data?.totalAccountsActive ?? 0,
    totalAccountsLocked: data?.totalAccountsLocked ?? 0,
    totalFamilies: data?.totalFamilies ?? 0,
    totalFamiliesWithActiveSub: data?.totalFamiliesWithActiveSub ?? 0,
    totalActiveSubscriptions: data?.totalActiveSubscriptions ?? 0,
    totalExpiredSubscriptions: data?.totalExpiredSubscriptions ?? 0,
    revenueThisMonth: data?.revenueThisMonth ?? 0,
    revenueLastMonth: data?.revenueLastMonth ?? 0,
    revenueTotal: data?.revenueTotal ?? 0,
    totalPayments: data?.totalPayments ?? 0,
    totalPaymentsSuccess: data?.totalPaymentsSuccess ?? 0,
    totalPaymentsFailed: data?.totalPaymentsFailed ?? 0,
    accountGrowth: data?.accountGrowth ?? [],
    revenueGrowth: data?.revenueGrowth ?? []
  }
})

// Trend calculation
const revenueTrend = computed(() => {
  const thisMonth = stats.value.revenueThisMonth
  const lastMonth = stats.value.revenueLastMonth
  if (lastMonth === 0) return { val: 100, up: true }
  const diff = ((thisMonth - lastMonth) / lastMonth) * 100
  return {
    val: Math.abs(Math.round(diff * 10) / 10),
    up: diff >= 0
  }
})

const activeSubPercentage = computed(() => {
  if (stats.value.totalFamilies === 0) return 0
  return Math.round((stats.value.totalFamiliesWithActiveSub / stats.value.totalFamilies) * 100)
})

const paymentSuccessRate = computed(() => {
  if (stats.value.totalPayments === 0) return 0
  return Math.round((stats.value.totalPaymentsSuccess / stats.value.totalPayments) * 100)
})

// Dynamic charts computation
const chartData = computed(() => {
  const accGrowth = stats.value.accountGrowth
  const revGrowth = stats.value.revenueGrowth

  // Combine unique months
  const monthsSet = new Set<string>()
  accGrowth.forEach(item => monthsSet.add(item.month))
  revGrowth.forEach(item => monthsSet.add(item.month))
  const labels = Array.from(monthsSet).sort()

  if (labels.length === 0) {
    return {
      labels: [t('systemDashboard.noDataYet')],
      accounts: [0],
      revenue: [0]
    }
  }

  const accounts = labels.map(m => {
    const found = accGrowth.find(item => item.month === m)
    return found ? (found.count ?? 0) : 0
  })

  const revenue = labels.map(m => {
    const found = revGrowth.find(item => item.month === m)
    return found ? (found.value ?? 0) : 0
  })

  return {
    labels,
    accounts,
    revenue
  }
})

const handleRefresh = () => {
  refetch()
}

const CHART_TABS = [
  { value: 'both' as const, label: t('common.all'), icon: LayoutGrid },
  { value: 'revenue' as const, label: t('systemDashboard.revenue'), icon: Banknote },
  { value: 'accounts' as const, label: t('systemDashboard.users'), icon: Users },
]
</script>

<template>
  <div class="p-2 sm:p-6 bg-slate-50 min-h-screen ">
    <!-- Header Section -->
    <PageHeader
        :title="t('systemDashboard.systemDashboard')"
        :description="t('systemDashboard.overviewOfActivityTransactionsAnd')"
        :icon="LayoutDashboard"
        class="mb-8"
    >
        <template #actions>
            <div class="flex gap-3 mt-4 md:mt-0">
              <AppButton :icon="RefreshCw" variant="secondary" @click="handleRefresh" :disabled="isLoading">
                  {{ t('systemDashboard.refresh') }}
              </AppButton>
            </div>
        </template>
    </PageHeader>

    <!-- Loading overlay or state -->
    <div v-if="isLoading" class="flex flex-col items-center justify-center h-96 bg-white rounded-2xl shadow-sm border border-slate-100 mb-8">
      <div class="w-10 h-10 border-4 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
      <span class="mt-4 text-sm font-semibold text-slate-500">{{ t('systemDashboard.loadingDashboardData') }}</span>
    </div>

    <div v-else>
      <!-- Quick Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <!-- Doanh Thu Tháng -->
        <div class="bg-white p-3 sm:p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
          <div class="absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-10 bg-amber-500"></div>
          <div class="flex items-start justify-between relative z-10">
            <div>
              <p class="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">{{ t('systemDashboard.revenueThisMonth') }}</p>
              <h3 class="text-2xl font-black text-slate-800">{{ formatMoney(stats.revenueThisMonth, 'VND') }}</h3>
              <div
                :class="['flex items-center gap-1 text-[11px] mt-2 font-bold', revenueTrend.up ? 'text-emerald-600' : 'text-rose-600']">
                <component :is="revenueTrend.up ? TrendingUp : TrendingDown" class="w-3 h-3" />
                {{ t('systemDashboard.valVsLastMonth', { val: revenueTrend.val }) }}
              </div>
            </div>
            <div class="p-3 rounded-xl bg-amber-500 shadow-lg shadow-amber-100">
              <CreditCard class="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <!-- Người Dùng (Accounts) -->
        <div class="bg-white p-3 sm:p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
          <div class="absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-10 bg-blue-500"></div>
          <div class="flex items-start justify-between relative z-10">
            <div>
              <p class="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">{{ t('systemDashboard.totalAccounts') }}</p>
              <h3 class="text-2xl font-black text-slate-800">{{ stats.totalAccounts }}</h3>
              <div class="flex items-center gap-2 text-[11px] mt-2 font-bold text-slate-500">
                <span class="text-emerald-600">{{ stats.totalAccountsActive }} active</span>
                <span>•</span>
                <span class="text-rose-600">{{ t('systemDashboard.totalaccountslockedLocked', { totalAccountsLocked: stats.totalAccountsLocked }) }}</span>
              </div>
            </div>
            <div class="p-3 rounded-xl bg-blue-500 shadow-lg shadow-blue-100">
              <Users class="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <!-- Gia Phả -->
        <div class="bg-white p-3 sm:p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
          <div class="absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-10 bg-emerald-500"></div>
          <div class="flex items-start justify-between relative z-10">
            <div>
              <p class="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">{{ t('systemDashboard.totalFamilyTrees') }}</p>
              <h3 class="text-2xl font-black text-slate-800">{{ stats.totalFamilies }}</h3>
              <div class="flex items-center gap-1.5 text-[11px] mt-2 font-bold text-emerald-600">
                <ShieldAlert class="w-3.5 h-3.5" />
                {{ t('systemDashboard.activesubpercentageSubscribedToAPlan', { activeSubPercentage }) }}
              </div>
            </div>
            <div class="p-3 rounded-xl bg-emerald-500 shadow-lg shadow-emerald-100">
              <GitFork class="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <!-- Giao Dịch & Gói Cước -->
        <div class="bg-white p-3 sm:p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
          <div class="absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-10 bg-rose-500"></div>
          <div class="flex items-start justify-between relative z-10">
            <div>
              <p class="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">{{ t('systemDashboard.activePlans') }}</p>
              <h3 class="text-2xl font-black text-slate-800">{{ stats.totalActiveSubscriptions }}</h3>
              <div class="flex items-center gap-1.5 text-[11px] mt-2 font-bold text-rose-600">
                <HeartHandshake class="w-3.5 h-3.5" />
                {{ t('systemDashboard.successfulPaymentsPaymentsuccessrate', { paymentSuccessRate }) }}
              </div>
            </div>
            <div class="p-3 rounded-xl bg-rose-500 shadow-lg shadow-rose-100">
              <Package class="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      <!-- Charts & Visualizations -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <!-- Biểu đồ biến động tăng trưởng -->
        <div class="lg:col-span-2 bg-white p-3 sm:p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
              <h3 class="font-bold text-slate-800 flex items-center gap-2">
                <LineChart class="w-5 h-5 text-blue-500" />
                {{ t('systemDashboard.growthRevenueChart') }}
              </h3>
              <AppSegmented
                  v-model="activeTab"
                  :label="t('systemDashboard.chartData')"
                  :options="CHART_TABS"
              />
            </div>

            <!-- GrowthChartSystem component -->
            <div class="relative w-full bg-slate-50/50 rounded-2xl border border-slate-100 p-4">
              <GrowthChartSystem
                :labels="chartData.labels"
                :accounts="chartData.accounts"
                :revenue="chartData.revenue"
                :active-tab="activeTab"
              />
            </div>
          </div>
        </div>

        <!-- Sơ đồ luồng hoạt động -->
        <div class="bg-white p-3 sm:p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div>
            <h3 class="font-bold text-slate-800 flex items-center gap-2 mb-6">
              <GitFork class="w-5 h-5 text-emerald-500" />
              {{ t('systemDashboard.distributionOverview') }}
            </h3>
            <div class="space-y-4">
              <!-- Doanh thu tổng hợp -->
              <div class="flex items-center justify-between p-3 bg-slate-50/50 rounded-xl border border-slate-100">
                <div class="flex items-center gap-3">
                  <div class="p-2 rounded-lg bg-amber-100 text-amber-700">
                    <Landmark class="w-4 h-4" />
                  </div>
                  <div>
                    <h4 class="text-xs font-bold text-slate-700">{{ t('systemDashboard.cumulativeRevenue') }}</h4>
                    <p class="text-[10px] text-slate-400">{{ t('systemDashboard.allTime') }}</p>
                  </div>
                </div>
                <span class="text-sm font-black text-slate-800">{{ formatMoney(stats.revenueTotal, 'VND') }}</span>
              </div>

              <!-- Gia phả Active Subscription -->
              <div class="flex items-center justify-between p-3 bg-slate-50/50 rounded-xl border border-slate-100">
                <div class="flex items-center gap-3">
                  <div class="p-2 rounded-lg bg-emerald-100 text-emerald-700">
                    <UserCheck class="w-4 h-4" />
                  </div>
                  <div>
                    <h4 class="text-xs font-bold text-slate-700">{{ t('systemDashboard.familiesWithAPlan') }}</h4>
                    <p class="text-[10px] text-slate-400">{{ t('systemDashboard.active') }}</p>
                  </div>
                </div>
                <span class="text-sm font-black text-slate-800">{{ stats.totalFamiliesWithActiveSub }} / {{ stats.totalFamilies }}</span>
              </div>

              <!-- Giao dịch thành công -->
              <div class="flex items-center justify-between p-3 bg-slate-50/50 rounded-xl border border-slate-100">
                <div class="flex items-center gap-3">
                  <div class="p-2 rounded-lg bg-blue-100 text-blue-700">
                    <Package class="w-4 h-4" />
                  </div>
                  <div>
                    <h4 class="text-xs font-bold text-slate-700">{{ t('systemDashboard.successfulTransactions') }}</h4>
                    <p class="text-[10px] text-slate-400">{{ t('systemDashboard.recordedByThePaymentGateway') }}</p>
                  </div>
                </div>
                <span class="text-sm font-black text-slate-800">{{ stats.totalPaymentsSuccess }} / {{ stats.totalPayments }}</span>
              </div>
            </div>
          </div>

          <div class="text-[10px] text-slate-400 text-center font-bold tracking-wider uppercase border-t border-slate-100 pt-4 mt-6">
            {{ t('systemDashboard.systemSafeSecure') }}
          </div>
        </div>
      </div>

      <!-- Hoạt động & Giao dịch -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div class="p-5 border-b border-slate-50 flex items-center justify-between">
            <h3 class="font-bold text-slate-800">{{ t('systemDashboard.systemActivity') }}</h3>
          </div>
          <div class="divide-y divide-slate-50">
            <div class="p-4 flex items-center gap-4 hover:bg-slate-50/50 transition-colors">
              <div class="w-10 h-10 rounded-full bg-brand-soft border border-brand-soft flex items-center justify-center shrink-0">
                <Users class="w-5 h-5 text-brand" />
              </div>
              <div class="flex-1">
                <div class="flex items-center justify-between">
                  <p class="text-xs font-bold text-slate-800">{{ t('systemDashboard.userAccounts') }}</p>
                  <span class="text-[10px] text-slate-400 font-bold">{{ t('systemDashboard.realTime') }}</span>
                </div>
                <p class="text-xs text-slate-500 mt-1">
                  {{ t('systemDashboard.recording') }} <span class="text-blue-600 font-bold">{{ stats.totalAccountsActive }}</span> {{ t('systemDashboard.accountsAreOperatingNormallyOn') }}
                </p>
              </div>
            </div>

            <div class="p-4 flex items-center gap-4 hover:bg-slate-50/50 transition-colors">
              <div class="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                <GitFork class="w-5 h-5 text-emerald-600" />
              </div>
              <div class="flex-1">
                <div class="flex items-center justify-between">
                  <p class="text-xs font-bold text-slate-800">{{ t('systemDashboard.familyTrees') }}</p>
                  <span class="text-[10px] text-slate-400 font-bold">{{ t('systemDashboard.realTime') }}</span>
                </div>
                <p class="text-xs text-slate-500 mt-1">
                  {{ t('systemDashboard.aTotalOf') }} <span class="text-emerald-600 font-bold">{{ stats.totalFamilies }}</span> {{ t('systemDashboard.familiesHaveBeenCreatedAnd') }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Thống kê tài chính & Giao dịch -->
        <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div class="p-5 border-b border-slate-50 flex items-center justify-between">
            <h3 class="font-bold text-slate-800">{{ t('systemDashboard.transactionDetails') }}</h3>
            <span
              class="flex items-center gap-1 text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded font-black uppercase">
              {{ t('systemDashboard.onlinePayments') }}
            </span>
          </div>
          <div class="p-5 space-y-4">
            <div class="grid grid-cols-3 gap-4 text-center">
              <div class="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div class="text-slate-400 text-[10px] font-bold uppercase tracking-wider">{{ t('systemDashboard.totalInvoices') }}</div>
                <div class="text-lg font-black text-slate-800 mt-1">{{ stats.totalPayments }}</div>
              </div>
              <div class="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100/30">
                <div class="text-emerald-500 text-[10px] font-bold uppercase tracking-wider">{{ t('notify.success') }}</div>
                <div class="text-lg font-black text-emerald-700 mt-1">{{ stats.totalPaymentsSuccess }}</div>
              </div>
              <div class="p-3 bg-rose-50/50 rounded-xl border border-rose-100/30">
                <div class="text-rose-500 text-[10px] font-bold uppercase tracking-wider">{{ t('common.failed') }}</div>
                <div class="text-lg font-black text-rose-700 mt-1">{{ stats.totalPaymentsFailed }}</div>
              </div>
            </div>

            <div class="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
              <span class="font-semibold text-slate-500">{{ t('systemDashboard.cumulativeRevenue2') }}</span>
              <span class="text-base font-black text-slate-800">{{ formatMoney(stats.revenueTotal, 'VND') }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cursor-pointer {
  transition: all 0.2s ease;
}
.cursor-pointer:hover {
  r: 8;
}
</style>

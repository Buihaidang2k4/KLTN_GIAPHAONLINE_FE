<script setup lang="ts">
import { computed, ref, type Component } from 'vue'
import { useRouter } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import { ArrowUpCircle, Calendar, Cake, ChevronRight, Images, LayoutDashboard, Layers, Plus, ScrollText, TreePine, Trophy, Users, Wallet } from 'lucide-vue-next'
import AppButton from '@/shared/ui/AppButton.vue'
import PageHeader from '@/shared/ui/PageHeader.vue'
import { useFamilyStore } from '@/entities/family/model/useFamilyStore'
import { useDashboardQuery } from '@/entities/dashboard/api/useDashboard'
import { useFamilyEventsByFamilyQuery } from '@/entities/event/api/useFamilyEvent'
import { heritageService } from '@/shared/api/heritage.service'
import { formatMoney } from '@/shared/utils/format-money'
import { CALENDAR_TYPE } from '@/shared/constants/type.constants'
import type { PageParamsEvents } from '@/shared/types/page-response.types'
import { t, localeTag } from '@/shared/i18n'

const router = useRouter()
const familyStore = useFamilyStore()
const familyId = computed(() => familyStore.currentFamilyId)

const { data: dashboardData } = useDashboardQuery(familyId)
const info = computed(() => dashboardData.value?.data)

const params = ref<PageParamsEvents>({ page: 0, size: 5, keyword: '', option: 'UPCOMING' })
const { data: eventData } = useFamilyEventsByFamilyQuery(familyId, params)

const { data: fund } = useQuery({
  queryKey: computed(() => ['family-fund-summary', familyId.value]),
  queryFn: () => heritageService.fundSummary(familyId.value!),
  enabled: computed(() => !!familyId.value),
})

const number = (value: number | undefined) => (value ?? 0).toLocaleString(localeTag())
const money = (value: number | undefined) => formatMoney(Number(value ?? 0), t('familyDashboard.vnd'))
const storage = (mb: number | undefined) =>
  !mb ? '0 MB' : mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${Math.round(mb)} MB`

/** Số ngày từ hôm nay tới một ngày dạng yyyy-MM-dd. */
function daysUntil(date?: string | null) {
  if (!date) return null
  const [y, m, d] = date.slice(0, 10).split('-').map(Number)
  const today = new Date()
  return Math.round((Date.UTC(y!, m! - 1, d!) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86_400_000)
}

const countdown = (days: number) =>
  days === 0 ? t('familyDashboard.today') : days === 1 ? t('familyDashboard.tomorrow') : t('familyDashboard.inDays', { days })

const events = computed(() => (eventData.value?.data?.items ?? []).map(event => {
  const date = event.nextOccurrenceDate
  const parts = date?.slice(0, 10).split('-')
  return {
    id: event.familyEventId,
    name: event.eventName,
    day: parts?.[2] ?? String(event.day ?? '—'),
    month: parts?.[1] ?? String(event.month ?? ''),
    days: daysUntil(date),
    detail: [event.eventTime, event.location].filter(Boolean).join(' · '),
    lunar: event.calendarType === CALENDAR_TYPE.LUNAR,
  }
}))
const upcomingTotal = computed(() => eventData.value?.data?.totalElements ?? events.value.length)

const stats = computed<{ label: string; value: string; note: string; icon: Component; route: string }[]>(() => [
  { label: t('common.member'), value: number(info.value?.totalPersons), note: t('familyDashboard.onFamilyTree'), icon: Users, route: '/family/trees' },
  { label: t('familyDashboard.generationCount'), value: number(info.value?.totalGenerations), note: t('familyDashboard.recordedGenerations'), icon: Layers, route: '/family/trees' },
  { label: t('family.nav.events'), value: number(upcomingTotal.value), note: t('familyDashboard.upcoming'), icon: Calendar, route: '/family/events' },
  { label: t('familyDashboard.fundBalance'), value: money(fund.value?.balance), note: t('familyDashboard.familyFund'), icon: Wallet, route: '/family/fund' },
])

/** Hai thanh tỉ lệ; phần còn lại so với tổng là chưa rõ. */
const ratios = computed(() => {
  const total = info.value?.totalPersons ?? 0
  const pair = (first: [string, number, string], second: [string, number, string]) => ({
    items: [first, second].map(([label, count, color]) => ({ label, count, color, width: total ? (count / total) * 100 : 0 })),
    unknown: Math.max(0, total - first[1] - second[1]),
  })
  return [
    pair([t('familyDashboard.male'), info.value?.maleCount ?? 0, 'bg-brand'], [t('familyDashboard.female'), info.value?.femaleCount ?? 0, 'bg-[#a5574c]']),
    pair([t('familyDashboard.alive'), info.value?.aliveCount ?? 0, 'bg-accent'], [t('familyDashboard.deceased'), info.value?.deceasedCount ?? 0, 'bg-ink-muted']),
  ]
})

const generations = computed(() => {
  const rows = info.value?.generationStats ?? []
  const max = Math.max(1, ...rows.map(row => row.total))
  return rows.map(row => ({ ...row, width: (row.total / max) * 100 }))
})

const birthdays = computed(() => (info.value?.birthdays ?? []).map(person => {
  const [, month, day] = person.birthDate.slice(0, 10).split('-')
  return { id: person.personId, name: person.fullName, date: `${day}/${month}` }
}))

const fundContributors = computed(() => (fund.value?.contributors ?? []).slice(0, 3))

const documents = computed(() => [
  { label: t('familyDashboard.photosAndVideos'), value: info.value?.totalAlbumMedias, icon: Images, route: '/family/albums' },
  { label: t('familyDashboard.achievements'), value: info.value?.totalAchievement, icon: Trophy, route: '/family/achievements' },
  { label: t('familyDashboard.customs'), value: info.value?.totalCustoms, icon: ScrollText, route: '/family/customs' },
])

const planDaysLeft = computed(() => daysUntil(info.value?.currentSubscriptionEndDate))
const planNote = computed(() => {
  const days = planDaysLeft.value
  if (days === null) return ''
  return days < 0
    ? t('familyDashboard.planExpired')
    : t('familyDashboard.planDaysLeft', { days, date: new Date(info.value!.currentSubscriptionEndDate).toLocaleDateString(localeTag()) })
})

const storagePercent = computed(() => {
  const total = info.value?.totalStorages
  return total ? Math.min(100, Math.round(((info.value?.totalUsedStorages ?? 0) / total) * 100)) : 0
})

const go = (route: string) => router.push(route)
</script>

<template>
  <div class="min-h-screen px-4 py-5 md:px-7 md:py-6">
    <main class="mx-auto max-w-7xl space-y-4">
      <PageHeader :title="info?.currentFamilyName || t('familyDashboard.administrationDashboard')"
        :description="t('familyDashboard.overviewSubtitle')" :icon="LayoutDashboard">
        <template #actions>
          <AppButton variant="secondary" :icon="Plus" @click="go('/family/events')">{{ t('familyDashboard.addEvent') }}</AppButton>
          <AppButton :icon="TreePine" @click="go('/family/trees')">{{ t('familyDashboard.openFamilyTree') }}</AppButton>
        </template>
      </PageHeader>

      <!-- Bốn số chính -->
      <ul class="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <li v-for="stat in stats" :key="stat.label">
          <button type="button" class="app-card app-card--framed block h-full w-full cursor-pointer px-5 py-4 text-left transition-shadow hover:shadow-md"
            @click="go(stat.route)">
            <span class="flex items-center gap-2 text-sm font-semibold text-ink-muted">
              <component :is="stat.icon" class="size-4 text-brand" aria-hidden="true" />{{ stat.label }}
            </span>
            <span class="mt-2 block break-words font-serif text-xl sm:text-3xl font-bold tabular-nums text-ink">{{ stat.value }}</span>
            <span class="mt-0.5 block text-xs text-ink-muted">{{ stat.note }}</span>
          </button>
        </li>
      </ul>

      <div class="grid items-start gap-4 lg:grid-cols-3">
        <div class="space-y-4 lg:col-span-2">
          <!-- Sắp tới -->
          <section class="app-card p-5">
            <div class="flex items-center justify-between gap-3 border-b border-line pb-3">
              <h2 class="text-base font-bold text-ink">{{ t('familyDashboard.upcomingEvents') }}</h2>
              <AppButton icon-end :icon="ChevronRight" variant="ghost" size="sm" @click="go('/family/events')">{{ t('common.all') }}</AppButton>
            </div>
            <ul v-if="events.length" class="divide-y divide-line">
              <li v-for="event in events" :key="event.id" class="flex items-center gap-4 py-3">
                <div class="w-14 shrink-0 rounded-md border border-accent-line bg-accent-soft py-1 text-center">
                  <p class="font-serif text-xl font-bold leading-tight text-brand">{{ event.day }}</p>
                  <p class="text-[11px] text-ink-muted">{{ t('familyDashboard.monthShort', { month: event.month }) }}</p>
                </div>
                <div class="min-w-0 flex-1">
                  <p class="truncate font-semibold text-ink">{{ event.name }}</p>
                  <p class="truncate text-xs text-ink-muted">
                    {{ event.lunar ? t('familyDashboard.lunarCalendar') : t('familyDashboard.solarCalendar') }}<template v-if="event.detail"> · {{ event.detail }}</template>
                  </p>
                </div>
                <span v-if="event.days !== null" class="shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold"
                  :class="event.days <= 7 ? 'bg-danger-soft text-danger' : 'bg-brand-soft text-brand'">{{ countdown(event.days) }}</span>
              </li>
            </ul>
            <p v-else class="py-8 text-center text-sm text-ink-muted">{{ t('familyDashboard.noEventsYet') }}</p>
          </section>

          <div class="grid items-start gap-4 md:grid-cols-2">
            <!-- Quỹ -->
            <section class="app-card p-5">
              <div class="flex items-center justify-between gap-3 border-b border-line pb-3">
                <h2 class="text-base font-bold text-ink">{{ t('familyDashboard.familyFund') }}</h2>
                <AppButton icon-end :icon="ChevronRight" variant="ghost" size="sm" @click="go('/family/fund')">{{ t('common.all') }}</AppButton>
              </div>
              <dl class="mt-3 space-y-2 text-sm">
                <div class="flex justify-between gap-3">
                  <dt class="text-ink-muted">{{ t('familyDashboard.income') }}</dt>
                  <dd class="font-semibold tabular-nums text-success">{{ money(fund?.totalIncome) }}</dd>
                </div>
                <div class="flex justify-between gap-3">
                  <dt class="text-ink-muted">{{ t('familyDashboard.expense') }}</dt>
                  <dd class="font-semibold tabular-nums text-danger">{{ money(fund?.totalExpense) }}</dd>
                </div>
              </dl>
              <template v-if="fundContributors.length">
                <p class="mb-1.5 mt-4 text-xs font-semibold text-accent-strong">{{ t('familyDashboard.topContributors') }}</p>
                <ol class="space-y-1 text-sm">
                  <li v-for="person in fundContributors" :key="person.name" class="flex justify-between gap-3">
                    <span class="truncate text-ink">{{ person.name }}</span>
                    <span class="shrink-0 tabular-nums text-ink-muted">{{ money(person.total) }}</span>
                  </li>
                </ol>
              </template>
            </section>

            <!-- Sinh nhật -->
            <section class="app-card p-5">
              <h2 class="flex items-center gap-2 border-b border-line pb-3 text-base font-bold text-ink">
                <Cake class="size-4 text-brand" aria-hidden="true" />{{ t('familyDashboard.birthdaysThisMonth') }}
              </h2>
              <ul v-if="birthdays.length" class="mt-2 text-sm">
                <li v-for="person in birthdays" :key="person.id" class="flex justify-between gap-3 py-1.5">
                  <span class="truncate text-ink">{{ person.name }}</span>
                  <span class="shrink-0 tabular-nums text-ink-muted">{{ person.date }}</span>
                </li>
              </ul>
              <p v-else class="py-6 text-center text-sm text-ink-muted">{{ t('familyDashboard.noBirthdays') }}</p>
            </section>
          </div>
        </div>

        <aside class="space-y-4">
          <!-- Cơ cấu dòng họ -->
          <section class="app-card p-5">
            <h2 class="border-b border-line pb-3 text-base font-bold text-ink">{{ t('familyDashboard.familyStructure') }}</h2>
            <div v-for="(ratio, index) in ratios" :key="index" class="mt-4">
              <div class="flex h-2.5 overflow-hidden rounded-full bg-surface-muted">
                <div v-for="item in ratio.items" :key="item.label" :class="item.color" :style="{ width: `${item.width}%` }" />
              </div>
              <div class="mt-1.5 flex flex-wrap gap-x-4 text-xs text-ink-muted">
                <span v-for="item in ratio.items" :key="item.label" class="flex items-center gap-1.5">
                  <i class="size-2 rounded-full" :class="item.color" />{{ item.label }}
                  <b class="tabular-nums text-ink">{{ number(item.count) }}</b>
                </span>
                <span v-if="ratio.unknown">{{ t('familyDashboard.unknownCount', { count: ratio.unknown }) }}</span>
              </div>
            </div>

            <template v-if="generations.length">
              <p class="mb-2 mt-5 text-xs font-semibold text-accent-strong">{{ t('familyDashboard.peoplePerGeneration') }}</p>
              <ul class="max-h-56 space-y-1.5 overflow-y-auto">
                <li v-for="row in generations" :key="row.generation" class="flex items-center gap-2 text-xs">
                  <span class="w-12 shrink-0 text-ink-muted">{{ t('familyDashboard.generationNumber', { number: row.generation }) }}</span>
                  <span class="h-3 flex-1 rounded-sm bg-surface-muted">
                    <span class="block h-full rounded-sm bg-brand/70" :style="{ width: `${row.width}%` }" />
                  </span>
                  <span class="w-7 shrink-0 text-right font-semibold tabular-nums text-ink">{{ row.total }}</span>
                </li>
              </ul>
            </template>
          </section>

          <!-- Tư liệu -->
          <section class="app-card p-2">
            <button v-for="item in documents" :key="item.route" type="button"
              class="flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-accent-soft"
              @click="go(item.route)">
              <component :is="item.icon" class="size-4 text-brand" aria-hidden="true" />
              <span class="flex-1 text-ink">{{ item.label }}</span>
              <b class="tabular-nums text-ink">{{ number(item.value) }}</b>
              <ChevronRight class="size-4 text-ink-muted" aria-hidden="true" />
            </button>
          </section>

          <!-- Gói dịch vụ -->
          <section class="app-card p-5">
            <div class="flex items-start justify-between gap-3">
              <div>
                <h2 class="text-base font-bold text-ink">{{ info?.currentSubscriptionPlanName || 'Free' }}</h2>
                <p class="mt-0.5 text-xs" :class="planDaysLeft !== null && planDaysLeft <= 14 ? 'text-danger' : 'text-ink-muted'">{{ planNote }}</p>
              </div>
              <AppButton :icon="ArrowUpCircle" variant="secondary" size="sm" @click="go('/family/plans')">{{ t('familyDashboard.upgrade') }}</AppButton>
            </div>
            <div class="mt-3 flex justify-between text-xs text-ink-muted">
              <span>{{ t('common.storage') }}</span>
              <span class="tabular-nums">{{ storage(info?.totalUsedStorages) }} / {{ storage(info?.totalStorages) }}</span>
            </div>
            <div class="mt-1 h-2 overflow-hidden rounded-full bg-surface-muted">
              <div class="h-full" :class="storagePercent > 80 ? 'bg-danger' : 'bg-brand'" :style="{ width: `${storagePercent}%` }" />
            </div>
          </section>
        </aside>
      </div>
    </main>
  </div>
</template>

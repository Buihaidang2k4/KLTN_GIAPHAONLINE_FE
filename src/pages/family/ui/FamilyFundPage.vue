<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { Pencil, Plus, Trash2, Wallet } from 'lucide-vue-next'
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import AppModal from '@/shared/ui/AppModal.vue'
import AppPagination from '@/shared/ui/AppPagination.vue'
import ConfirmForm from '@/shared/ui/ConfirmForm.vue'
import { useDeleteFundEntryMutation, useFundEntriesQuery, useFundSummaryQuery, useSaveFundEntryMutation } from '@/entities/fund/api/useFund'
import { useFamilyStore } from '@/entities/family/model/useFamilyStore'
import { FUND_TYPE, type FundType } from '@/shared/constants/type.constants'
import type { FundTransaction } from '@/shared/types/family/heritage.types'
import { formatMoney } from '@/shared/utils/format-money'
import { formatDate } from '@/shared/utils/format-date'
import { useConfirmDialog } from '@/shared/composables/useConfirmDialog'
import { t } from '@/shared/i18n'

const familyStore = useFamilyStore()
const familyId = computed(() => familyStore.currentFamilyId)
const page = ref(0)
const typeFilter = ref<FundType | undefined>(undefined)
watch([familyId, typeFilter], () => (page.value = 0))

const { data: summary } = useFundSummaryQuery(familyId)
const { data: entries, isLoading } = useFundEntriesQuery(familyId, page, typeFilter)
const { mutate: saveEntry, isPending: saving } = useSaveFundEntryMutation(familyId)
const { mutate: deleteEntry } = useDeleteFundEntryMutation(familyId)
const confirm = useConfirmDialog()
const { show: showConfirm, title: confirmTitle, description: confirmDescription, confirmText, cancelText, variant: confirmVariant } = confirm

const showForm = ref(false)
const editingId = ref<number>()
const form = reactive({
    fundType: FUND_TYPE.INCOME as FundType, amount: 0, personName: '', content: '', entryDate: '',
})

const open = (entry?: FundTransaction) => {
    editingId.value = entry?.fundTransactionId
    Object.assign(form, {
        fundType: entry?.fundType ?? FUND_TYPE.INCOME,
        amount: entry?.amount ?? 0,
        personName: entry?.personName ?? '',
        content: entry?.content ?? '',
        entryDate: entry?.entryDate ?? new Date().toLocaleDateString('en-CA'),
    })
    showForm.value = true
}

const save = () => saveEntry({ req: { ...form }, entryId: editingId.value }, { onSuccess: () => (showForm.value = false) })

const remove = async (entry: FundTransaction) => {
    const ok = await confirm.askConfirm({
        title: t('common.confirmDeletion'),
        description: t('heritage.fund.confirmDelete'),
        confirmText: t('common.delete'),
    })
    if (ok) deleteEntry(entry.fundTransactionId)
}
</script>

<template>
    <div class="min-h-screen bg-surface p-4 md:p-8">
        <div class="max-w-6xl mx-auto space-y-6">
            <PageHeader :title="t('heritage.fund.title')" :description="t('heritage.fund.description')" :icon="Wallet">
                <template #actions>
                    <AppButton v-if="summary?.canManage" :icon="Plus" @click="open()">{{ t('heritage.fund.add') }}</AppButton>
                </template>
            </PageHeader>

            <div class="grid gap-4 sm:grid-cols-3">
                <div class="bg-white rounded-2xl border border-line p-5">
                    <p class="text-xs font-bold uppercase text-ink-muted">{{ t('heritage.fund.income') }}</p>
                    <p class="text-2xl font-black text-emerald-700">{{ formatMoney(summary?.totalIncome ?? 0, 'VND') }}</p>
                </div>
                <div class="bg-white rounded-2xl border border-line p-5">
                    <p class="text-xs font-bold uppercase text-ink-muted">{{ t('heritage.fund.expense') }}</p>
                    <p class="text-2xl font-black text-rose-700">{{ formatMoney(summary?.totalExpense ?? 0, 'VND') }}</p>
                </div>
                <div class="bg-white rounded-2xl border border-line p-5">
                    <p class="text-xs font-bold uppercase text-ink-muted">{{ t('heritage.fund.balance') }}</p>
                    <p class="text-2xl font-black text-ink">{{ formatMoney(summary?.balance ?? 0, 'VND') }}</p>
                </div>
            </div>

            <div class="grid gap-6 lg:grid-cols-[1fr_320px]">
                <section class="bg-white rounded-2xl border border-line overflow-hidden">
                    <div class="p-4 border-b border-line">
                        <select v-model="typeFilter" class="app-control">
                            <option :value="undefined">{{ t('heritage.fund.all') }}</option>
                            <option :value="FUND_TYPE.INCOME">{{ t('heritage.fund.income') }}</option>
                            <option :value="FUND_TYPE.EXPENSE">{{ t('heritage.fund.expense') }}</option>
                        </select>
                    </div>
                    <p v-if="isLoading" class="p-8 text-center text-ink-muted">{{ t('heritage.loading') }}</p>
                    <p v-else-if="!entries?.items.length" class="p-8 text-center text-ink-muted">{{ t('heritage.fund.empty') }}</p>
                    <ul v-else class="divide-y divide-line">
                        <li v-for="entry in entries.items" :key="entry.fundTransactionId" class="flex flex-wrap items-center gap-x-4 gap-y-1 p-4">
                            <div class="min-w-0 basis-full sm:flex-1 sm:basis-0">
                                <p class="font-bold text-ink break-words">{{ entry.personName }}</p>
                                <p class="text-sm text-ink-muted">{{ formatDate(entry.entryDate) }}<template v-if="entry.content"> · {{ entry.content }}</template></p>
                            </div>
                            <p class="font-black whitespace-nowrap"
                                :class="entry.fundType === FUND_TYPE.INCOME ? 'text-emerald-700' : 'text-rose-700'">
                                {{ entry.fundType === FUND_TYPE.INCOME ? '+' : '-' }}{{ formatMoney(entry.amount) }}
                            </p>
                            <template v-if="summary?.canManage">
                                <AppIconButton :icon="Pencil" :label="t('heritage.edit')" size="sm" @click="open(entry)" />
                                <AppIconButton :icon="Trash2" :label="t('heritage.delete')" size="sm" @click="remove(entry)" />
                            </template>
                        </li>
                    </ul>
                </section>

                <aside class="bg-white rounded-2xl border border-line p-5 h-fit">
                    <h2 class="font-bold text-ink mb-3">{{ t('heritage.fund.honor') }}</h2>
                    <p v-if="!summary?.contributors.length" class="text-sm text-ink-muted">{{ t('heritage.fund.empty') }}</p>
                    <ol v-else class="space-y-2">
                        <li v-for="(c, i) in summary.contributors" :key="c.name" class="flex justify-between gap-3 text-sm">
                            <span class="truncate">{{ i + 1 }}. {{ c.name }}</span>
                            <b class="whitespace-nowrap">{{ formatMoney(c.total) }}</b>
                        </li>
                    </ol>
                </aside>
            </div>

            <AppPagination v-if="(entries?.totalPages ?? 0) > 1" :page="page + 1" :total-pages="entries!.totalPages"
                :has-next="page + 1 < entries!.totalPages" :has-prev="page > 0" @next="page++" @prev="page--" />
        </div>

        <AppModal :open="showForm" :title="t('heritage.fund.entry')" :icon="Wallet" @close="showForm = false">
            <form class="space-y-3" @submit.prevent="save">
                <select v-model="form.fundType" class="app-control w-full">
                    <option :value="FUND_TYPE.INCOME">{{ t('heritage.fund.income') }}</option>
                    <option :value="FUND_TYPE.EXPENSE">{{ t('heritage.fund.expense') }}</option>
                </select>
                <label class="block text-sm font-semibold">{{ t('heritage.fund.amount') }}
                    <input v-model.number="form.amount" type="number" min="1" step="1" required class="app-control w-full" />
                </label>
                <label class="block text-sm font-semibold">{{ t('heritage.fund.person') }}
                    <input v-model.trim="form.personName" maxlength="150" required class="app-control w-full" />
                </label>
                <label class="block text-sm font-semibold">{{ t('heritage.fund.content') }}
                    <input v-model="form.content" maxlength="500" class="app-control w-full" />
                </label>
                <label class="block text-sm font-semibold">{{ t('heritage.fund.date') }}
                    <input v-model="form.entryDate" type="date" required class="app-control w-full" />
                </label>
                <AppButton :icon="Plus" type="submit" block :loading="saving">{{ t('heritage.save') }}</AppButton>
            </form>
        </AppModal>
        <ConfirmForm :show="showConfirm" :title="confirmTitle" :description="confirmDescription" :confirm-text="confirmText"
            :cancel-text="cancelText" :variant="confirmVariant" @close="confirm.onClose" @confirm="confirm.onConfirm" />
    </div>
</template>

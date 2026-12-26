<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Check, Copy, Download, Link2, RotateCcw, Trash2, Upload, Wrench, X } from 'lucide-vue-next'
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import InsightTabs from './InsightTabs.vue'
import { treeExtraService, type Proposal, type ShareLink, type TrashItem } from '@/shared/api/tree-extra.service'
import { IMPORT_COLUMNS, parseRows, type ParsedRow } from '@/pages/family/model/tree/import-sheet'
import { getApiErrorMessage } from '@/shared/utils/get-api-error-message'
import { notify } from '@/shared/utils/notify'
import { t, localeTag } from '@/shared/i18n'

const props = defineProps<{ open: boolean; categoryId: number; canWrite: boolean; canDelete: boolean; canShare: boolean }>()
const emit = defineEmits<{ close: []; changed: [] }>()

const tabs = computed(() => [
    props.canWrite && { value: 'import', label: t('treeExtra.import') },
    props.canDelete && { value: 'trash', label: t('treeExtra.trash') },
    props.canShare && { value: 'share', label: t('treeExtra.share') },
    props.canWrite && { value: 'proposals', label: t('treeExtra.proposals') },
].filter(Boolean) as { value: string; label: string }[])
const tab = ref<string>('import')
const busy = ref(false)

const trash = ref<TrashItem[]>([])
const links = ref<ShareLink[]>([])
const proposals = ref<Proposal[]>([])
const rows = ref<ParsedRow[]>([])
const days = ref(30)

const hasError = computed(() => rows.value.some((r) => r.error))
const date = (value: string) => new Date(value).toLocaleDateString(localeTag())
const linkUrl = (link: ShareLink) => `${window.location.origin}/share/${link.token}`

async function run(action: () => Promise<unknown>, done?: string) {
    busy.value = true
    try {
        await action()
        if (done) notify.success(t('notify.info'), done)
    } catch (error) {
        notify.error(t('notify.info'), getApiErrorMessage(error) || t('treeExtra.failed'))
    } finally {
        busy.value = false
    }
}

function load() {
    const id = props.categoryId
    if (tab.value === 'trash') run(async () => (trash.value = await treeExtraService.trash(id)))
    if (tab.value === 'share') run(async () => (links.value = await treeExtraService.shares(id)))
    if (tab.value === 'proposals') run(async () => (proposals.value = await treeExtraService.proposals(id)))
}

watch(() => props.open, (open) => {
    if (!open) return
    rows.value = []
    if (!tabs.value.some((item) => item.value === tab.value)) tab.value = tabs.value[0]?.value ?? 'import'
    load()
})
watch(tab, load)

async function downloadSample() {
    const XLSX = await import('xlsx')
    const header = IMPORT_COLUMNS.map((c) => t(`treeExtra.column.${c}`))
    const name = (letter: string) => t('treeExtra.sampleName', { letter })
    const male = t('treeExtra.gender.1')
    const sample = [
        ['1', name('A'), male, '1920', '1990', '', '', '2'],
        ['2', name('B'), t('treeExtra.gender.2'), '1925', '', '', '', ''],
        ['3', name('C'), male, '05/03/1950', '', '1', '2', ''],
    ]
    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet([header, ...sample]), 'Gia pha')
    XLSX.writeFile(book, 'mau-nhap-gia-pha.xlsx')
}

async function readFile(event: Event) {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    await run(async () => {
        const XLSX = await import('xlsx')
        const csv = file.name.toLowerCase().endsWith('.csv')
        const book = csv
            ? XLSX.read(await file.text(), { type: 'string', raw: true })
            : XLSX.read(await file.arrayBuffer(), { cellDates: true })
        const sheet = book.Sheets[book.SheetNames[0]!]!
        rows.value = parseRows(XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' }))
        if (!rows.value.length) notify.error(t('notify.info'), t('treeExtra.emptyFile'))
    })
}

const importRows = () => run(async () => {
    const count = await treeExtraService.importPeople(props.categoryId,
        rows.value.map(({ line: _line, error: _error, ...row }) => row))
    rows.value = []
    emit('changed')
    notify.success(t('notify.info'), t('treeExtra.imported', { n: count }))
})

const restore = (item: TrashItem) => run(async () => {
    await treeExtraService.restore(item.id)
    trash.value = trash.value.filter((i) => i.id !== item.id)
    emit('changed')
}, t('treeExtra.restored'))

const createLink = () => run(async () => {
    links.value = [await treeExtraService.createShare(props.categoryId, days.value), ...links.value]
})
const revoke = (link: ShareLink) => run(async () => {
    await treeExtraService.revokeShare(link.id)
    links.value = links.value.filter((l) => l.id !== link.id)
})
const copy = (link: ShareLink) => run(() => navigator.clipboard.writeText(linkUrl(link)), t('treeExtra.copied'))

const review = (proposal: Proposal, approve: boolean) => run(async () => {
    await treeExtraService.review(proposal.id, approve)
    proposals.value = proposals.value.filter((p) => p.id !== proposal.id)
    if (approve) emit('changed')
})
</script>

<template>
    <AppModal :open="open" :title="t('treeExtra.tools')" :icon="Wrench" size="xl" @close="emit('close')">
        <InsightTabs v-model="tab" :options="tabs" />
        <p v-if="!tabs.length" class="py-8 text-center text-sm text-ink-muted">{{ t('errors.http.forbidden') }}</p>

        <section v-if="tab === 'import' && canWrite" class="mt-4 space-y-3 text-sm">
            <p class="text-ink-muted">{{ t('treeExtra.importHint') }}</p>
            <div class="flex flex-wrap gap-2">
                <AppButton :icon="Download" variant="secondary" size="sm" @click="downloadSample">{{ t('treeExtra.sample') }}</AppButton>
                <label class="app-btn app-btn--primary app-btn--sm cursor-pointer">
                    <Upload class="size-3.5" />{{ t('treeExtra.chooseFile') }}
                    <input type="file" accept=".xlsx,.xls,.csv" class="sr-only" @change="readFile">
                </label>
            </div>
            <template v-if="rows.length">
                <div class="max-h-72 overflow-auto rounded-lg border border-line">
                    <table class="w-full text-xs">
                        <thead class="sticky top-0 bg-surface-muted text-left">
                            <tr>
                                <th class="p-2">#</th>
                                <th v-for="c in IMPORT_COLUMNS" :key="c" class="p-2">{{ t(`treeExtra.column.${c}`) }}</th>
                                <th class="p-2" />
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="row in rows" :key="row.line" class="border-t border-line" :class="{ 'bg-danger-soft': row.error }">
                                <td class="p-2 text-ink-muted">{{ row.line }}</td>
                                <td v-for="c in IMPORT_COLUMNS" :key="c" class="p-2">
                                    {{ c === 'gender' ? t(`treeExtra.gender.${row.gender}`) : row[c] }}
                                </td>
                                <td class="p-2 text-danger">{{ row.error ? t(`treeExtra.rowError.${row.error}`) : '' }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <AppButton :icon="Check" size="sm" :disabled="busy || hasError" @click="importRows">
                    {{ t('treeExtra.importCount', { n: rows.length }) }}
                </AppButton>
            </template>
        </section>

        <section v-else-if="tab === 'trash'" class="mt-4 text-sm">
            <p class="text-ink-muted">{{ t('treeExtra.trashHint') }}</p>
            <p v-if="!trash.length" class="py-6 text-center text-ink-muted">{{ t('treeExtra.trashEmpty') }}</p>
            <ul v-else class="divide-y divide-line">
                <li v-for="item in trash" :key="item.id" class="flex items-center justify-between gap-3 py-2.5">
                    <div>
                        <p class="font-semibold text-ink">{{ item.fullName }}</p>
                        <p class="text-xs text-ink-muted">{{ t('treeExtra.trashDates', { deleted: date(item.deletedAt), purge: date(item.purgeAt) }) }}</p>
                    </div>
                    <AppButton :icon="RotateCcw" variant="secondary" size="sm" :disabled="busy" @click="restore(item)">{{ t('treeExtra.restore') }}</AppButton>
                </li>
            </ul>
        </section>

        <section v-else-if="tab === 'share'" class="mt-4 space-y-3 text-sm">
            <p class="rounded-lg border border-accent-line bg-accent-soft p-3 text-ink">{{ t('treeExtra.shareWarning') }}</p>
            <div class="flex flex-wrap items-center gap-2">
                <select v-model.number="days" class="app-control !w-auto">
                    <option v-for="n in [7, 30, 90, 365]" :key="n" :value="n">{{ t('treeExtra.days', { n }) }}</option>
                </select>
                <AppButton :icon="Link2" size="sm" :disabled="busy" @click="createLink">{{ t('treeExtra.createLink') }}</AppButton>
            </div>
            <ul class="divide-y divide-line">
                <li v-for="link in links" :key="link.id" class="flex items-center gap-2 py-2">
                    <div class="min-w-0 flex-1">
                        <p class="truncate font-mono text-xs text-ink">{{ linkUrl(link) }}</p>
                        <p class="text-xs text-ink-muted">{{ t('treeExtra.expires', { date: date(link.expiresAt) }) }}</p>
                    </div>
                    <AppButton :icon="Copy" variant="secondary" size="sm" @click="copy(link)">{{ t('treeExtra.copy') }}</AppButton>
                    <AppButton :icon="Trash2" variant="danger-soft" size="sm" @click="revoke(link)">{{ t('treeExtra.revoke') }}</AppButton>
                </li>
            </ul>
        </section>

        <section v-else-if="tab === 'proposals'" class="mt-4 text-sm">
            <p v-if="!proposals.length" class="py-6 text-center text-ink-muted">{{ t('treeExtra.noProposals') }}</p>
            <ul v-else class="divide-y divide-line">
                <li v-for="p in proposals" :key="p.id" class="py-3">
                    <p class="font-semibold text-ink">{{ p.personName }} <span class="font-normal text-ink-muted">· {{ p.authorName }} · {{ date(p.createdAt) }}</span></p>
                    <ul class="my-1 text-ink">
                        <li v-for="(value, field) in p.changes" :key="field">{{ t(`treeExtra.field.${field}`) }}: <b>{{ value }}</b></li>
                    </ul>
                    <p v-if="p.note" class="text-xs text-ink-muted">{{ p.note }}</p>
                    <div class="mt-2 flex gap-2">
                        <AppButton :icon="Check" size="sm" :disabled="busy" @click="review(p, true)">{{ t('treeExtra.approve') }}</AppButton>
                        <AppButton :icon="X" variant="secondary" size="sm" :disabled="busy" @click="review(p, false)">{{ t('treeExtra.reject') }}</AppButton>
                    </div>
                </li>
            </ul>
        </section>
    </AppModal>
</template>

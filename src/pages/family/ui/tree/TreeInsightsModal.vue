<script setup lang="ts">
import { computed, ref } from 'vue'
import { ClipboardCheck } from 'lucide-vue-next'
import AppModal from '@/shared/ui/AppModal.vue'
import InsightTabs from './InsightTabs.vue'
import { branchStats, findIssues, type PersonNode } from '@/pages/family/model/tree/analysis'
import { t } from '@/shared/i18n'

/** Hộp thoại "Phân tích cây": lỗi dữ liệu cần sửa và so sánh các chi. */
const props = defineProps<{ open: boolean; nodes: PersonNode[] }>()
const emit = defineEmits<{ close: []; select: [id: number] }>()

const tab = ref<'issues' | 'branches'>('issues')
const issues = computed(() => (props.open ? findIssues(props.nodes) : []))
const stats = computed(() => (props.open ? branchStats(props.nodes) : { ancestor: '', branches: [] }))
</script>

<template>
    <AppModal :open="open" :title="t('treeTools.insights')" :icon="ClipboardCheck" size="lg" @close="emit('close')">
        <InsightTabs v-model="tab" :options="[
            { value: 'issues', label: t('treeTools.dataCheck', { n: issues.length }) },
            { value: 'branches', label: t('treeTools.branches') },
        ]" />

        <template v-if="tab === 'issues'">
            <p v-if="!issues.length" class="py-8 text-center text-sm text-ink-muted">{{ t('treeTools.noIssues') }}</p>
            <ul v-else class="mt-3 divide-y divide-line">
                <li v-for="(issue, index) in issues" :key="index">
                    <button type="button" class="flex w-full cursor-pointer items-start gap-3 py-2.5 text-left hover:bg-accent-soft"
                        @click="emit('select', issue.personId)">
                        <span class="mt-1.5 size-2 shrink-0 rounded-full" :class="issue.severe ? 'bg-danger' : 'bg-accent'" />
                        <span class="min-w-0">
                            <span class="block text-sm font-semibold text-ink">{{ issue.name }}</span>
                            <span class="block text-xs text-ink-muted">{{ t(`treeTools.issue.${issue.type}`, { other: issue.other ?? '' }) }}</span>
                        </span>
                    </button>
                </li>
            </ul>
        </template>

        <template v-else>
            <p v-if="!stats.branches.length" class="py-8 text-center text-sm text-ink-muted">{{ t('treeTools.noBranches') }}</p>
            <template v-else>
                <p class="mt-3 text-sm text-ink-muted">{{ t('treeTools.branchesOf', { name: stats.ancestor }) }}</p>
                <table v-stack-table class="mt-2 w-full text-sm">
                    <thead>
                        <tr class="border-b border-line text-left text-xs text-ink-muted">
                            <th class="py-2">{{ t('treeTools.branch') }}</th>
                            <th class="py-2 text-right">{{ t('treeTools.members') }}</th>
                            <th class="py-2 text-right">{{ t('treeTools.generations') }}</th>
                            <th class="py-2 text-right">{{ t('treeTools.alive') }}</th>
                            <th class="py-2 text-right">{{ t('treeTools.deceased') }}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="branch in stats.branches" :key="branch.personId" class="border-b border-line tabular-nums">
                            <td class="py-2">
                                <button type="button" class="cursor-pointer text-left font-semibold text-brand underline"
                                    @click="emit('select', branch.personId)">{{ branch.name }}</button>
                            </td>
                            <td class="py-2 text-right">{{ branch.members }}</td>
                            <td class="py-2 text-right">{{ branch.generations }}</td>
                            <td class="py-2 text-right">{{ branch.alive }}</td>
                            <td class="py-2 text-right">{{ branch.deceased }}</td>
                        </tr>
                    </tbody>
                </table>
            </template>
        </template>
    </AppModal>
</template>

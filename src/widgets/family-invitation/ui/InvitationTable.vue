<script setup lang="ts">
import AppSegmented from '@/shared/ui/AppSegmented.vue'
import type { Component } from 'vue'
import AppButton from '@/shared/ui/AppButton.vue'
import { notify } from '@/shared/utils/notify'
import { computed, ref } from "vue"
import { Clock, CheckCircle, XCircle, AlertCircle, Ban, Mail, Check, CircleCheck, CircleX, List, TimerOff, X, Link2 } from 'lucide-vue-next'
import type {
    FamilyInvitationStatus,
    InviteInvitationMemberRes,
} from "@/shared/types/family/family-invitation.types"
import { t } from '@/shared/i18n'
import { FAMILY_INVITATION_STATUS } from '@/shared/constants/type.constants'

const props = defineProps<{
    title: string
    description?: string
    items: InviteInvitationMemberRes[]
    mode: "received" | "sent"
    loading?: boolean
}>()

const emit = defineEmits<{
    (e: "accept", token: string): void
    (e: "reject", token: string): void
    (e: "cancel", invitationId: number): void
}>()

const copyLink = async (link: string) => {
    const copied = await navigator.clipboard.writeText(link).then(() => true, () => false)
    if (copied) notify.success(t('notify.info'), t('familyInvitation.linkCopied'))
    else notify.info(t('notify.info'), link)
}

const currentFilter = ref<FamilyInvitationStatus | "ALL">("ALL")
const keyword = ref("")

const filterOptions: { label: string; value: FamilyInvitationStatus | 'ALL'; icon: Component }[] = [
    { label: t('common.all'), value: 'ALL', icon: List },
    { label: t('dashboardTransactions.pending'), value: FAMILY_INVITATION_STATUS.PENDING, icon: Clock },
    { label: t('invitationTable.accepted'), value: FAMILY_INVITATION_STATUS.ACCEPTED, icon: CircleCheck },
    { label: t('invitationTable.declined'), value: FAMILY_INVITATION_STATUS.DECLINED, icon: CircleX },
    { label: t('common.expired'), value: FAMILY_INVITATION_STATUS.EXPIRED, icon: TimerOff },
    { label: t('invitationTable.invitationCancelled'), value: FAMILY_INVITATION_STATUS.CANCELED, icon: Ban },
]

const filteredItems = computed(() => {
    let result = props.items ?? []

    if (currentFilter.value !== "ALL") {
        result = result.filter(
            (item) => item.invitationStatus === currentFilter.value
        )
    }

    const q = keyword.value.trim().toLowerCase()
    if (q) {
        result = result.filter(
            (item) =>
                item.familyName?.toLowerCase().includes(q) ||
                item.invitedEmail?.toLowerCase().includes(q)
        )
    }

    return result
})

/** Nhãn, màu và icon theo trạng thái lời mời. */
const getStatusConfig = (status: FamilyInvitationStatus) => {
    switch (status) {
        case FAMILY_INVITATION_STATUS.PENDING:
            return {
                label: t('dashboardTransactions.pending'),
                class: "bg-amber-50 text-amber-700 border-amber-200",
                icon: Clock,
            }
        case FAMILY_INVITATION_STATUS.ACCEPTED:
            return {
                label: t('invitationTable.accepted'),
                class: "bg-emerald-50 text-emerald-700 border-emerald-200",
                icon: CheckCircle,
            }
        case FAMILY_INVITATION_STATUS.DECLINED:
            return {
                label: t('invitationTable.declined'),
                class: "bg-rose-50 text-rose-700 border-rose-200",
                icon: XCircle,
            }
        case FAMILY_INVITATION_STATUS.EXPIRED:
            return {
                label: t('common.expired'),
                class: "bg-slate-100 text-slate-600 border-slate-200",
                icon: AlertCircle,
            }
        case FAMILY_INVITATION_STATUS.CANCELED:
            return {
                label: t('invitationTable.cancelled'),
                class: "bg-red-50 text-red-700 border-red-200",
                icon: Ban,
            }
        default:
            return {
                label: status,
                class: "bg-slate-50 text-slate-600 border-slate-200",
                icon: Clock,
            }
    }
}

const getRoleName = (roleName: string) => {
    switch (roleName) {
        case "FAMILY_VIEWER":
            return t('common.viewer')
        case "FAMILY_EDITOR":
            return t('common.editor')
        case "FAMILY_ADMIN":
            return t('common.administrator')
        default:
            return roleName
    }
}

const canAcceptOrDecline = (status: FamilyInvitationStatus) => status === FAMILY_INVITATION_STATUS.PENDING
const canCancel = (status: FamilyInvitationStatus) => status === FAMILY_INVITATION_STATUS.PENDING

</script>

<template>
    <div class="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div class="p-5 border-b border-slate-100 space-y-4">
            <div>
                <h3 class="text-lg font-bold text-slate-800">{{ title }}</h3>
                <p class="text-sm text-slate-500">{{ description }}</p>
            </div>

            <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <input v-model="keyword" type="text" :placeholder="t('invitationTable.searchByEmailOrFamily')"
                    class="app-control w-full lg:max-w-sm" />

                <AppSegmented
                    v-model="currentFilter"
                    :label="t('dashboardSubscriptions.filterByStatus')"
                    :options="filterOptions"
                />
            </div>
        </div>

        <div v-if="loading" class="p-10 text-center text-sm text-slate-500">
            {{ t('common.loadingData') }}
        </div>

        <div v-else class="overflow-x-auto">
            <table v-stack-table class="w-full min-w-[1280px] table-fixed text-left border-collapse">
                <colgroup>
                    <col class="w-[120px]" />
                    <col class="w-[230px]" />
                    <col class="w-[210px]" />
                    <col class="w-[130px]" />
                    <col class="w-[125px]" />
                    <col class="w-[210px]" />
                    <col class="w-[110px]" />
                    <col class="w-[150px]" />
                    <col class="w-[145px]" />
                    <col class="w-[145px]" />
                </colgroup>
                <thead>
                    <tr class="bg-slate-50 border-b border-slate-100">
                        <th
                            class="px-5 py-3 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap text-right">
                            {{ t('common.action') }}</th>
                        <th class="px-5 py-3 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{{ t('invitationTable.recipient') }}
                        </th>
                        <th class="px-5 py-3 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{{ t('dashboardFeedbacks.sender') }}
                        </th>
                        <th class="px-5 py-3 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap ">{{ t('invitationTable.family') }}
                        </th>
                        <th class="px-5 py-3 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{{ t('common.status2') }}</th>
                        <th class="px-5 py-3 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{{ t('invitationTable.invitationCode') }}
                        </th>
                        <th class="px-5 py-3 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{{ t('common.role') }}
                        </th>
                        <th class="px-5 py-3 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{{ t('invitationTable.invitation') }}
                        </th>
                        <th class="px-5 py-3 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{{ t('common.createdOn') }}
                        </th>
                        <th class="px-5 py-3 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{{ t('common.expired') }}
                        </th>

                    </tr>
                </thead>

                <tbody class="divide-y divide-slate-100">
                    <tr v-for="invite in filteredItems" :key="invite.familyInvitationId"
                        class="hover:bg-slate-50 transition-colors">

                        <td class="px-5 py-4 text-right">
                            <div class="flex items-center justify-end gap-2">
                                <template v-if="mode === 'received' && canAcceptOrDecline(invite.invitationStatus)">
                                    <AppButton :icon="Check" size="sm" @click="emit('accept', invite.inviteToken)">
                                        {{ t('familyAuditHistory.accept') }}
                                    </AppButton>
                                    <AppButton :icon="X" variant="danger-soft" size="sm" @click="emit('reject', invite.inviteToken)">
                                        {{ t('common.rejected') }}
                                    </AppButton>
                                </template>

                                <template v-else-if="mode === 'sent' && canCancel(invite.invitationStatus)">
                  <AppButton v-if="invite.inviteLink" :icon="Link2" variant="secondary" size="sm" @click="copyLink(invite.inviteLink)">
                    {{ t('invitationTable.copyLink') }}
                  </AppButton>
                                    <AppButton :icon="X" variant="danger-soft" size="sm" @click="emit('cancel', invite.familyInvitationId)">
                                        {{ t('familyAuditHistory.cancelInvitation') }}
                                    </AppButton>
                                </template>

                                <span v-else class="text-xs text-slate-400">--</span>
                            </div>
                        </td>

                        <td class="px-5 py-4">
                            <div class="flex items-center gap-3">
                                <div
                                    class="w-8 h-8 shrink-0 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                                    <Mail :size="14" />
                                </div>
                                <span class="min-w-0 truncate text-sm font-medium text-slate-700" :title="invite.invitedEmail">
                                    {{ invite.invitedEmail }}
                                </span>
                            </div>
                        </td>

                        <td class="px-5 py-4 text-sm text-slate-600">
                            <span class="block truncate" :title="invite.invitedByEmail || '--'">
                                {{ invite.invitedByEmail || '--' }}
                            </span>
                        </td>

                        <td class="px-5 py-4 text-sm text-slate-600">
                            <span class="block truncate" :title="invite.familyName">
                                {{ invite.familyName }}
                            </span>
                        </td>

                        <td class="px-5 py-4">
                            <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border"
                                :class="getStatusConfig(invite.invitationStatus).class">
                                <component :is="getStatusConfig(invite.invitationStatus).icon" :size="12" />
                                {{ getStatusConfig(invite.invitationStatus).label }}
                            </div>
                        </td>

                        <td class="px-5 py-4 text-sm text-slate-500">
                            <span class="block break-all font-mono text-xs leading-5" :title="invite.inviteToken">
                                {{ invite.inviteToken }}
                            </span>
                        </td>

                        <td class="px-5 py-4 text-sm text-slate-500">
                            <span class="block truncate" :title="getRoleName(invite.roleName)">
                                {{ getRoleName(invite.roleName) }}
                            </span>
                        </td>

                        <td class="px-5 py-4 text-sm text-slate-500">
                            <span class="line-clamp-3 break-words" :title="invite.message">
                                {{ invite.message || '--' }}
                            </span>
                        </td>

                        <td class="px-5 py-4 text-sm text-slate-500">
                            <span class="block break-words text-xs leading-5">
                                {{ invite.createdAt }}
                            </span>
                        </td>

                        <td class="px-5 py-4 text-sm text-slate-500">
                            <span class="block break-words text-xs leading-5">
                                {{ invite.expiredAt }}
                            </span>
                        </td>

                    </tr>

                    <tr v-if="filteredItems.length === 0">
                        <td colspan="10" class="px-5 py-12 text-center text-sm text-slate-500">
                            {{ t('invitationTable.noMatchingInvitations') }}
                        </td>
                    </tr>
                </tbody>
            </table>


        </div>
    </div>
</template>

<style scoped>
.overflow-x-auto::-webkit-scrollbar {
    height: 8px;
}

.overflow-x-auto::-webkit-scrollbar-track {
    background: transparent;
}

.overflow-x-auto::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 999px;
}
</style>

<script setup lang="ts">
import type { FamilyMemberRes, FamilyMemberRoleType } from '@/shared/types/family/family-member.types'
import FamilyMemberItem from '@/widgets/member-list/ui/FamilyMemberItem.vue'
import { t } from '@/shared/i18n'

defineProps<{
    members: FamilyMemberRes[]
    getStatus: (status: FamilyMemberRes['status']) => string
}>()

const emit = defineEmits<{
    remove: [id: number],
    updateMemberRole: [familyId: number, memberId: number, newRole: FamilyMemberRoleType]
}>()

</script>

<template>
    <div>
        <div class="p-4 border-b border-slate-100 bg-slate-50/50">
            <h3 class="text-xl font-bold text-slate-900 mb-3">
                {{ t('familyMemberList.familyMembers') }}
                <span class="ml-2 text-base font-medium text-slate-500">
                    {{ t('familyMemberList.countMembers', { count: members.length }) }}
                </span>
            </h3>
        </div>

        <div
            class="hidden grid-cols-12 items-center gap-3 px-4 py-3 md:grid bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wide rounded-t-xl">
            <div class="col-span-12 md:col-span-5">{{ t('common.fullName') }}</div>
            <div class="col-span-6 md:col-span-2">{{ t('familyMemberList.position') }}</div>
            <div class="col-span-6 md:col-span-2">{{ t('common.status2') }}</div>
            <div class="col-span-8 md:col-span-2">{{ t('familyMemberList.joinedOn') }}</div>
            <div class="col-span-4 md:col-span-1 text-right">{{ t('common.action') }}</div>
        </div>


        <div class="divide-y divide-slate-100">
            <FamilyMemberItem v-for="member in members" :key="member.accountId" :member="member"
                @remove="emit('remove', member.accountId)"
                @update-member-role="(familyId, memberId, newRole) => emit('updateMemberRole', familyId, memberId, newRole)"
                :get-status="getStatus" />
        </div>

    </div>
</template>
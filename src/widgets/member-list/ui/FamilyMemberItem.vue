<script setup lang="ts">
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import type { FamilyMemberRes, FamilyMemberRoleType } from "@/shared/types/family/family-member.types"
import { formatDate } from "@/shared/utils/format-date"
import { Mail, Settings, Trash2 } from 'lucide-vue-next'
import { t } from '@/shared/i18n'
import { FAMILY_MEMBER_STATUS } from '@/shared/constants/type.constants'

defineProps<{
    member: FamilyMemberRes
    getStatus: (status: FamilyMemberRes["status"]) => string
}>()

const emit = defineEmits<{
    remove: [id: number],
    updateMemberRole: [familyId: number, memberId: number, newRole: FamilyMemberRoleType]
}>()

const isAdmin = (member: FamilyMemberRes) => member.roleName === "FAMILY_ADMIN"

const getRoleLabel = (roleName: string) => {
    switch (roleName) {
        case "FAMILY_ADMIN":
            return t('common.administrator')
        case "FAMILY_EDITOR":
            return t('common.editor')
        case "FAMILY_VIEWER":
            return t('common.viewer')
        default:
            return roleName
    }
}

const getRoleClass = (roleName: string) => {
    switch (roleName) {
        case "FAMILY_ADMIN":
            return "bg-amber-100 text-amber-700"
        case "FAMILY_EDITOR":
            return "bg-blue-100 text-blue-700"
        case "FAMILY_VIEWER":
            return "bg-slate-100 text-slate-700"
        default:
            return "bg-slate-100 text-slate-700"
    }
}

const getStatusClass = (status: FamilyMemberRes["status"]) => {
    switch (status) {
        case FAMILY_MEMBER_STATUS.ACTIVE:
            return "bg-emerald-100 text-emerald-700"
        case FAMILY_MEMBER_STATUS.LEFT:
            return "bg-amber-100 text-amber-700"
        case FAMILY_MEMBER_STATUS.REMOVED:
            return "bg-slate-100 text-slate-600"
        default:
            return "bg-slate-100 text-slate-600"
    }
}
</script>

<template>
    <div
        class="grid grid-cols-12 items-center gap-3 px-4 py-4 border-b border-slate-200 hover:bg-slate-50 transition-colors">
        <!-- Cột 1: thông tin thành viên -->
        <div class="col-span-12 md:col-span-5 flex items-center gap-3 min-w-0">
            <div class="relative shrink-0">
                <div
                    class="w-11 h-11 rounded-full overflow-hidden bg-linear-to-r from-orange-400 to-amber-500 flex items-center justify-center text-white text-sm font-semibold">
                    <span>{{ member.email?.charAt(0).toUpperCase() }}</span>
                </div>

                <div v-if="member.status === FAMILY_MEMBER_STATUS.ACTIVE"
                    class="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
            </div>

            <div class="min-w-0">
                <div class="font-medium text-slate-800 truncate">
                    {{ member.fullName }}
                </div>

                <div class="flex items-center gap-1 text-slate-500 text-sm truncate">
                    <Mail :size="14" class="shrink-0" />
                    <span class="truncate">{{ member.email }}</span>
                </div>
            </div>
        </div>

        <!-- Cột 2: vai trò -->
        <div class="col-span-6 md:col-span-2">
            <span class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium"
                :class="getRoleClass(member.roleName)">
                {{ getRoleLabel(member.roleName) }}
            </span>
        </div>

        <!-- Cột 3: trạng thái -->
        <div class="col-span-6 md:col-span-2">
            <span class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium"
                :class="getStatusClass(member.status)">
                {{ getStatus(member.status) }}
            </span>
        </div>

        <!-- Cột 4: ngày tham gia -->
        <div class="col-span-8 md:col-span-2 text-sm text-slate-500">
            {{ formatDate(member.joinedAt) }}
        </div>

        <div class="col-span-4 md:col-span-1 flex items-center justify-end gap-1">
            <template v-if="!isAdmin(member)">
                <AppIconButton
                    :icon="Settings"
                    :label="t('familyMemberItem.changeRole')"
                    variant="brand"
                    size="sm"
                    @click="emit('updateMemberRole', member.familyId, member.accountId, member.roleName as FamilyMemberRoleType)" />

                <AppIconButton
                    :icon="Trash2"
                    :label="t('familyMemberItem.removeMember')"
                    variant="danger"
                    size="sm"
                    @click="emit('remove', member.accountId)" />
            </template>
        </div>
    </div>
</template>
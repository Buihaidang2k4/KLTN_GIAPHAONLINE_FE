<script setup lang="ts">
import PageHeader from '@/shared/ui/PageHeader.vue'
import { Eye, RefreshCw, Search, UserPlus, ShieldCheck } from 'lucide-vue-next'
import AppButton from '@/shared/ui/AppButton.vue'
import { computed, ref } from "vue"

import { useFamilyMembers } from "@/entities/family-member/model/useFamilyMembers"
import { useFamilyMembersQuery, useRemoveMemberMutation, useUpdateMemberRoleMutation } from "@/entities/family-member/api/useFamilyMember"
import { useInviteMemberMutation } from "@/entities/family-member/api/useFamilyInvitation"

import FamilyMemberList from "@/widgets/member-list/ui/FamilyMemberList.vue"
import AddFamilyMemberForm from "@/shared/ui/AddFamilyInvitationMemberForm.vue"
import type { CreateFamilyInvitationReq } from "@/shared/types/family/family-invitation.types"
import type { FamilyMemberRes, FamilyMemberRoleType } from "@/shared/types/family/family-member.types"
import { useRouter } from "vue-router"
import { useFamilyStore } from "@/entities/family/model/useFamilyStore"
import { useFamilyPermissions } from "@/entities/family/model/useFamilyPermissions"
import { notify } from "@/shared/utils/notify"
import { useConfirmDialog } from "@/shared/composables/useConfirmDialog"
import ConfirmForm from "@/shared/ui/ConfirmForm.vue"
import { useMyInfoQuery } from "@/entities/user/api/useAccount"
import { useFamilySubscriptionStore } from "@/entities/subscription/model/useFamilySubscriptionStore"
import UpdateMemberRoleForm from "@/features/family-member-manage/ui/UpdateMemberRoleForm.vue"
import { t } from '@/shared/i18n'

const searchKeyword = ref("")
const router = useRouter();
const familyStore = useFamilyStore();

const familyId = computed(() => familyStore.currentFamilyId);
// check permission
const { canManageMember, withPermission } = useFamilyPermissions(familyId);

// check quota
const subStore = useFamilySubscriptionStore();

const {
    data: familyMembersData,
    isLoading,
    isError,
    refetch,
} = useFamilyMembersQuery(familyId)

const familyMembers = computed<FamilyMemberRes[]>(() => familyMembersData.value?.data ?? [])

const { safeMembers, getMemberStatusLabel } = useFamilyMembers(familyMembers)
const removeMememberMutation = useRemoveMemberMutation();
const { data: currentAccount } = useMyInfoQuery();
const updateMemeberRoleMutation = useUpdateMemberRoleMutation();
const inviteMember = useInviteMemberMutation();


const currentAccountId = computed(() => currentAccount.value?.data?.accountId);

const {
    show: showConfirm,
    isLoading: isConfirmLoading,
    title: confirmTitle,
    description: confirmDescription,
    confirmText,
    cancelText,
    variant: confirmVariant,
    askConfirm,
    onConfirm: onConfirmDialog,
    onClose: onCloseConfirm,
} = useConfirmDialog()

const filteredMembers = computed(() => {
    const keyword = searchKeyword.value.trim().toLowerCase()

    if (!keyword) return safeMembers.value ?? []

    return (safeMembers.value ?? []).filter((member: any) => {
        const fullName = member.fullName?.toLowerCase() ?? ""
        const email = member.email?.toLowerCase() ?? ""
        const role = member.roleName?.toLowerCase() ?? member.role?.toLowerCase() ?? ""

        return (
            fullName.includes(keyword) ||
            email.includes(keyword) ||
            role.includes(keyword)
        )
    })
})

const isShowFormAddMember = ref(false);
const isShowFormUpdateMemberRole = ref(false);
const selectedMemberForUpdate = ref<FamilyMemberRes | null>(null)

const openForm = withPermission(canManageMember, () => isShowFormAddMember.value = true)
const closeFrom = () => isShowFormAddMember.value = false;
const handleOpenUpdateMemberRole = withPermission(canManageMember, (familyIdParam: number, memberId: number) => {
    const member = familyMembers.value.find((item) => item.familyId === familyIdParam && item.accountId === memberId)

    if (!member) return

    selectedMemberForUpdate.value = member
    isShowFormUpdateMemberRole.value = true
})
const closeFromUpdateRole = () => {
    selectedMemberForUpdate.value = null
    isShowFormUpdateMemberRole.value = false
};



function goToInvitationDetail() {
    router.push("/family/invitations");
}

function handleAddMemberSubmit(form: CreateFamilyInvitationReq) {
    if (form.roleName === 'FAMILY_ADMIN' && !subStore.guardAddAdmin()) return;

    if (!familyId.value) return;
    closeFrom();

    //  api 
    inviteMember.mutate({
        familyId: familyId.value,
        data: form
    });
}


function handleUpdateRoleSubmit(newRole: FamilyMemberRoleType) {
    if (!familyId.value || !selectedMemberForUpdate.value) return;

    const targetId = selectedMemberForUpdate.value.accountId;
    closeFromUpdateRole();

    updateMemeberRoleMutation.mutate({
        familyId: familyId.value,
        targetAccountId: targetId,
        data: {
            roleName: newRole
        }
    })
}

const handleRemoveMemeber = withPermission(canManageMember, async (memeberId: number) => {
    if (!familyId.value) {
        notify.error(t('notify.error'), t('familyManageMembers.couldNotDetermineTheCurrent'))
        return
    }

    if (memeberId === currentAccountId.value) {
        notify.error(t('notify.error'), t('familyManageMembers.youCannotRemoveYourOwn'))
        return
    }

    const ok = await askConfirm({
        title: t('common.confirmDeletion'),
        description: t('familyChartViewer.doYouWantToDelete'),
        confirmText: t('common.delete'),
        variant: 'danger',
    })
    if (!ok) return
    removeMememberMutation.mutate({
        familyId: familyId.value,
        targetAccountId: memeberId
    }, {
        onSuccess: () => notify.success(t('notify.info'), t('familyManageMembers.memberRemoved'))
    })
})

function handleSearch() {
}
</script>

<template>
    <div class="min-h-screen bg-surface p-4 sm:p-6">
        <div class="mx-auto max-w-7xl space-y-4">
            <PageHeader :title="t('common.administrator')" :description="t('familyManageMembers.assignRolesAndInviteRelatives')" :icon="ShieldCheck" />
            <div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                    <div class="flex flex-1 gap-2">
                        <input v-model="searchKeyword" type="text" :placeholder="t('familyManageMembers.searchMembers')"
                            class="app-control w-full sm:max-w-sm"
                            @keyup.enter="handleSearch" />
                        <AppButton :icon="Search" @click="handleSearch">
                            {{ t('familyManageMembers.search') }}
                        </AppButton>
                    </div>

                    <AppButton :icon="Eye" variant="secondary" @click="goToInvitationDetail">
                        {{ t('familyManageMembers.viewInvitationDetails') }}
                    </AppButton>

                    <AppButton :icon="UserPlus" @click="openForm">
                        {{ t('familyManageMembers.inviteAMember') }}
                    </AppButton>

                    <AddFamilyMemberForm v-if="isShowFormAddMember" @close="closeFrom"
                        @submit="handleAddMemberSubmit" />

                    <UpdateMemberRoleForm v-if="isShowFormUpdateMemberRole && selectedMemberForUpdate"
                        :member="selectedMemberForUpdate" @close="closeFromUpdateRole"
                        @submit="handleUpdateRoleSubmit" />
                </div>

            <div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div v-if="isLoading" class="flex min-h-60 items-center justify-center px-4 text-sm text-slate-500">
                    {{ t('familyManageMembers.loadingMembers') }}
                </div>

                <div v-else-if="isError" class="flex min-h-60 flex-col items-center justify-center px-4 text-center">
                    <h3 class="text-base font-semibold text-slate-700">{{ t('familyManageMembers.couldNotLoadData') }}</h3>
                    <p class="mt-1 text-sm text-slate-500">{{ t('familyManageMembers.pleaseTryAgainLater') }}</p>
                    <AppButton :icon="RefreshCw" variant="secondary" class="mt-4" @click="() => refetch()">
                        {{ t('familyEvents.reload') }}
                    </AppButton>
                </div>

                <div v-else-if="!filteredMembers.length"
                    class="flex min-h-60 flex-col items-center justify-center px-4 text-center">
                    <h3 class="text-base font-semibold text-slate-700">{{ t('familyManageMembers.noMatchingMembers') }}</h3>
                    <p class="mt-1 text-sm text-slate-500">
                        {{ t('familyManageMembers.tryAnotherKeywordOrAdd') }}
                    </p>
                </div>

                <div v-else class="p-4 sm:p-6">
                    <FamilyMemberList :members="filteredMembers" :get-status="getMemberStatusLabel"
                        @remove="handleRemoveMemeber" @update-member-role="handleOpenUpdateMemberRole" />
                </div>
            </div>
        </div>

        <ConfirmForm
            :show="showConfirm"
            :is-loading="isConfirmLoading"
            :title="confirmTitle"
            :description="confirmDescription"
            :confirm-text="confirmText"
            :cancel-text="cancelText"
            :variant="confirmVariant"
            @close="onCloseConfirm"
            @confirm="onConfirmDialog"
        />
    </div>
</template>


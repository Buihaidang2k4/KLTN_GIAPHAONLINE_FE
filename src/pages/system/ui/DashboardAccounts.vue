<script setup lang="ts">
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { computed, ref, watch } from 'vue'
import { Users, UserPlus, ShieldCheck, Trash2, UserCheck, UserX, Search, Phone, ShieldAlert, Clock, Lock, Pencil } from 'lucide-vue-next'
import { useAccountsQuery, useChangeStatusLockMutation, useSoftDeleteAccountMutation } from '@/entities/user/api/useAccount'
import UpdateStatusLockModal from '@/features/account-manage/ui/UpdateStatusLockModal.vue'
import UpdateAccountModal from '@/features/account-manage/ui/UpdateAccountModal.vue'
import CreateAccountModal from '@/features/account-manage/ui/CreateAccountModal.vue'
import { notify } from '@/shared/utils/notify'
import { usePagination } from '@/shared/composables/common/usePagination'
import { useConfirmDialog } from '@/shared/composables/useConfirmDialog'
import AppPagination from '@/shared/ui/AppPagination.vue'
import ConfirmForm from '@/shared/ui/ConfirmForm.vue'
import type { AccountRes } from '@/shared/types/account/account.types'
import { t, localeTag } from '@/shared/i18n'
import { ACCOUNT_STATUS, ROLE_SCOPE_TYPE } from '@/shared/constants/type.constants'

const searchQuery = ref('')
const filterStatus = ref('ALL') // ACTIVE, LOCKED, or ALL
const sort = ref('createdAt,desc')

const {
    pagination,
    currentPage,
    hasNextPage,
    hasPrevPage,
    nextPage,
    prevPage,
    setTotalPages
} = usePagination(10, 0)

const params = computed(() => ({
    page: pagination.page,
    size: pagination.size,
    sort: sort.value
}))

// Fetch Paged Accounts from Backend
const { data: accountsData, isLoading: isFetching } = useAccountsQuery(searchQuery, filterStatus, params)


const accountsList = computed(() => accountsData.value?.data?.items ?? [])
const totalElements = computed(() => accountsData.value?.data?.totalElements ?? 0)

watch(
    () => accountsData.value?.data?.totalPages,
    (total) => setTotalPages(total || 0),
    { immediate: true }
)

// Reset page when searching or changing filter status
watch([searchQuery, filterStatus], () => {
    pagination.page = 0
})

// Fetch All Accounts for accurate global stats
const { data: allAccountsData } = useAccountsQuery('', 'ALL', computed(() => ({ page: 0, size: 1000, sort: 'createdAt,desc' })))
const allAccounts = computed(() => allAccountsData.value?.data?.items ?? [])
const globalTotal = computed(() => allAccounts.value.length)
const activeCount = computed(() => allAccounts.value.filter(a => a.accountStatus === ACCOUNT_STATUS.ACTIVE).length)
const lockedCount = computed(() => allAccounts.value.filter(a => a.accountStatus === ACCOUNT_STATUS.LOCKED).length)
const pendingCount = computed(() => allAccounts.value.filter(a => a.accountStatus === ACCOUNT_STATUS.PENDING).length)
const deletedCount = computed(() => allAccounts.value.filter(a => a.accountStatus === ACCOUNT_STATUS.DELETED).length)

// Format ISO date string nicely
const formatDate = (isoString: string) => {
    if (!isoString) return 'N/A'
    const date = new Date(isoString)
    return new Intl.DateTimeFormat(localeTag(), {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(date)
}

const getRoleBadgeClass = (roleName: string) => {
    if (roleName === 'SYSTEM_ADMIN') return 'bg-blue-50 text-blue-700 border-blue-100'
    if (roleName === 'FAMILY_ADMIN') return 'bg-amber-50 text-amber-700 border-amber-100'
    return 'bg-gray-50 text-gray-600 border-gray-200'
}

const getAccountScope = (roles: any[]) => {
    if (!roles || roles.length === 0) return 'UNKNOWN'
    const hasSystem = roles.some(r => r.scopeType === ROLE_SCOPE_TYPE.SYSTEM)
    if (hasSystem) return ROLE_SCOPE_TYPE.SYSTEM
    const hasFamily = roles.some(r => r.scopeType === ROLE_SCOPE_TYPE.FAMILY)
    if (hasFamily) return ROLE_SCOPE_TYPE.FAMILY
    return 'UNKNOWN'
}

const isStatusModalOpen = ref(false)
const selectedAccount = ref<AccountRes | null>(null)

const changeStatusMutation = useChangeStatusLockMutation()

const openStatusModal = (account: AccountRes) => {
    selectedAccount.value = account
    isStatusModalOpen.value = true
}

const handleUpdateStatus = (data: { accountStatus: any; lockReason: string | null }) => {
    if (!selectedAccount.value) return
    changeStatusMutation.mutate({
        accountId: selectedAccount.value.accountId,
        data: {
            accountStatus: data.accountStatus,
            lockReason: data.lockReason
        }
    }, {
        onSuccess: () => {
            isStatusModalOpen.value = false
            notify.success(t('notify.info'), t('dashboardAccounts.accountStatusUpdated'))
        },
        onError: () => {
            notify.error(t('notify.info'), t('dashboardAccounts.failedToUpdateAccountStatus'))
        }
    })
}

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

const softDeleteMutation = useSoftDeleteAccountMutation()

const handleDeleteAccount = async (account: AccountRes) => {
    const ok = await askConfirm({
        title: t('common.confirmDeletion'),
        description: t('dashboardAccounts.areYouSureYouWant', { value: account.fullName || account.email }),
        confirmText: t('common.delete'),
        variant: 'danger',
    })
    if (!ok) return
    softDeleteMutation.mutate(account.accountId, {
        onSuccess: () => {
            notify.success(t('notify.info'), t('dashboardAccounts.accountDeleted'))
        },
        onError: () => {
            notify.error(t('notify.info'), t('dashboardAccounts.failedToDeleteAccount'))
        }
    })
}
const isEditModalOpen = ref(false)
const editingAccount = ref<AccountRes | null>(null)

const openEditModal = (account: AccountRes) => {
    editingAccount.value = account
    isEditModalOpen.value = true
}

const handleEditSuccess = () => {
    isEditModalOpen.value = false
    editingAccount.value = null
}

const isCreateModalOpen = ref(false)

const openCreateModal = () => {
    isCreateModalOpen.value = true
}

const handleCreateSuccess = () => {
    isCreateModalOpen.value = false
}
</script>

<template>
    <div class="min-h-screen bg-gray-50 p-3 sm:p-6">
        <!-- Header Section -->
        <PageHeader
            :title="t('dashboardAccounts.accountPermissionManagement')"
            :description="t('dashboardAccounts.manageAllUsersAndAccess')"
            :icon="Users"
            class="mb-8"
        >
            <template #actions>
                <AppButton :icon="UserPlus" class="mt-4 md:mt-0" @click="openCreateModal">
                    {{ t('dashboardAccounts.addNewAccount') }}
                </AppButton>
            </template>
        </PageHeader>

        <!-- Stats Cards -->
        <div class="mb-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5">
            <div class="bg-white p-5 rounded-xl shadow-sm border border-amber-100">
                <div class="text-amber-500 font-semibold mb-2 uppercase text-[10px] tracking-wider">{{ t('dashboardAccounts.totalAccounts') }}</div>
                <div class="text-2xl font-bold text-gray-800">
                    <span v-if="isFetching"
                        class="inline-block w-5 h-5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin"></span>
                    <span v-else>{{ globalTotal }}</span>
                </div>
            </div>
            <div class="bg-white p-5 rounded-xl shadow-sm border border-amber-100">
                <div class="text-green-500 font-semibold mb-2 uppercase text-[10px] tracking-wider">{{ t('common.active') }}</div>
                <div class="text-2xl font-bold text-gray-800">
                    <span v-if="isFetching"
                        class="inline-block w-5 h-5 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></span>
                    <span v-else>{{ activeCount }}</span>
                </div>
            </div>
            <div class="bg-white p-5 rounded-xl shadow-sm border border-amber-100">
                <div class="text-red-500 font-semibold mb-2 uppercase text-[10px] tracking-wider">{{ t('dashboardAccounts.locked') }}</div>
                <div class="text-2xl font-bold text-gray-800">
                    <span v-if="isFetching"
                        class="inline-block w-5 h-5 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></span>
                    <span v-else>{{ lockedCount }}</span>
                </div>
            </div>
            <div class="bg-white p-5 rounded-xl shadow-sm border border-amber-100">
                <div class="text-blue-500 font-semibold mb-2 uppercase text-[10px] tracking-wider">{{ t('dashboardAccounts.pendingActivation') }}</div>
                <div class="text-2xl font-bold text-gray-800">
                    <span v-if="isFetching"
                        class="inline-block w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                    <span v-else>{{ pendingCount }}</span>
                </div>
            </div>
            <div class="bg-white p-5 rounded-xl shadow-sm border border-amber-100">
                <div class="text-gray-500 font-semibold mb-2 uppercase text-[10px] tracking-wider">{{ t('dashboardAccounts.deleted') }}</div>
                <div class="text-2xl font-bold text-gray-800">
                    <span v-if="isFetching"
                        class="inline-block w-5 h-5 border-2 border-gray-600 border-t-transparent rounded-full animate-spin"></span>
                    <span v-else>{{ deletedCount }}</span>
                </div>
            </div>
        </div>

        <!-- Main Table Container -->
        <div class="overflow-hidden rounded-xl border border-amber-100 bg-white shadow-sm">
            <div
                class="flex flex-col gap-4 border-b border-gray-100 bg-white p-4 md:flex-row md:items-center md:justify-between">
                <div class="relative w-full md:w-80 lg:w-96">
                    <Search class="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input v-model="searchQuery" type="text" :placeholder="t('dashboardAccounts.searchByNameOrEmail')"
                        class="app-control w-full pl-10" />
                </div>
                <div class="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                    <span class="text-sm text-gray-500">{{ t('dashboardAccounts.filterByStatus') }}</span>
                    <select v-model="filterStatus"
                        class="app-control">
                        <option value="ALL">{{ t('common.all') }}</option>
                        <option :value="ACCOUNT_STATUS.ACTIVE">{{ t('common.active2') }}</option>
                        <option :value="ACCOUNT_STATUS.LOCKED">{{ t('dashboardAccounts.locked2') }}</option>
                        <option :value="ACCOUNT_STATUS.PENDING">{{ t('dashboardAccounts.pendingActivation') }}</option>
                        <option :value="ACCOUNT_STATUS.DELETED">{{ t('dashboardAccounts.deleted') }}</option>
                    </select>
                </div>
            </div>

            <div class="overflow-x-auto scrollbar-thin scrollbar-thumb-amber-200 scrollbar-track-gray-100">
                <table v-stack-table class="min-w-275 w-full text-left">
                    <thead>
                        <tr class="bg-amber-50/50 text-amber-900 text-xs font-bold uppercase tracking-widest">
                            <th class="px-6 py-4 text-center w-12">ID</th>
                            <th class="px-6 py-4">{{ t('common.member') }}</th>
                            <th class="px-6 py-4">{{ t('common.phoneNumber') }}</th>
                            <th class="px-6 py-4">{{ t('common.role') }}</th>
                            <th class="px-6 py-4 text-center">{{ t('common.scope') }}</th>
                            <th class="px-6 py-4">{{ t('common.status2') }}</th>
                            <th class="px-6 py-4">{{ t('common.createdOn') }}</th>
                            <th class="px-6 py-4 text-center">{{ t('common.action') }}</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100">
                        <tr v-if="isFetching">
                            <td colspan="8" class="px-6 py-20 text-center">
                                <div class="flex flex-col items-center gap-2">
                                    <span class="inline-block w-8 h-8 border-3 border-amber-600 border-t-transparent rounded-full animate-spin"></span>
                                    <p class="text-sm text-gray-500">{{ t('common.loadingData') }}</p>
                                </div>
                            </td>
                        </tr>
                        <tr v-for="user in accountsList" v-else :key="user.accountId"
                            class="hover:bg-amber-50/30 transition-colors group">
                            <td class="px-6 py-4 text-center font-mono font-bold text-gray-400 text-xs">
                                #{{ user.accountId }}
                            </td>
                            <td class="px-6 py-4">
                                <div class="flex items-center gap-3">
                                    <!-- Avatar fallback if null -->
                                    <div v-if="user.avatarUrl"
                                        class="w-10 h-10 rounded-full overflow-hidden border border-amber-200 shadow-sm shrink-0">
                                        <img :src="user.avatarUrl" :alt="user.fullName"
                                            class="w-full h-full object-cover" />
                                    </div>
                                    <div v-else
                                        class="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold uppercase shadow-sm border border-amber-200 shrink-0 text-sm">
                                        {{ user.fullName ? user.fullName.charAt(0) : '?' }}
                                    </div>
                                    <div class="min-w-0">
                                        <div class="font-bold text-gray-800 truncate text-sm">
                                            {{ user.fullName || t('dashboardAccounts.anonymousUser') }}
                                        </div>
                                        <div class="text-xs text-gray-400 truncate">{{ user.email }}</div>
                                    </div>
                                </div>
                            </td>
                            <td class="px-6 py-4">
                                <div v-if="user.phoneNumber"
                                    class="flex items-center gap-1.5 text-xs text-gray-600 font-semibold font-mono">
                                    <Phone class="w-3.5 h-3.5 text-gray-400" />
                                    {{ user.phoneNumber }}
                                </div>
                                <span v-else class="text-xs text-gray-400 font-medium">___</span>
                            </td>
                            <td class="px-6 py-4">
                                <div class="flex flex-wrap gap-1">
                                    <span v-for="role in user.roles" :key="role.name" :class="[
                                        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider',
                                        getRoleBadgeClass(role.name)
                                    ]">
                                        <ShieldCheck class="w-3 h-3 text-amber-600" />
                                        {{ role.name ? role.name.replace('ROLE_', '') : t('dashboardAccounts.noRoleAssigned') }}
                                    </span>
                                    <span v-if="!user.roles || user.roles.length === 0"
                                        class="text-xs text-gray-400 font-medium">
                                        {{ t('dashboardAccounts.noRoleAssigned') }}
                                    </span>
                                </div>
                            </td>
                            <td class="px-6 py-4 text-center">
                                <span :class="[
                                    'inline-flex items-center px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border',
                                    getAccountScope(user.roles) === ROLE_SCOPE_TYPE.SYSTEM
                                        ? 'bg-blue-50 text-blue-600 border-blue-100'
                                        : getAccountScope(user.roles) === ROLE_SCOPE_TYPE.FAMILY
                                            ? 'bg-orange-50 text-orange-600 border-orange-100'
                                            : 'bg-gray-50 text-gray-500 border-gray-200'
                                ]">
                                    {{ getAccountScope(user.roles) }}
                                </span>
                            </td>
                            <td class="px-6 py-4">
                                <div class="flex flex-col gap-0.5">
                                    <span :class="[
                                        'inline-flex items-center px-2.5 py-0.5 whitespace-nowrap rounded-full text-[10px] font-black border uppercase tracking-widest w-fit',
                                        user.accountStatus === ACCOUNT_STATUS.ACTIVE
                                            ? 'bg-green-50 text-green-700 border-green-100'
                                            : user.accountStatus === ACCOUNT_STATUS.LOCKED
                                                ? 'bg-red-50 text-red-700 border-red-100'
                                                : user.accountStatus === ACCOUNT_STATUS.PENDING
                                                    ? 'bg-blue-50 text-blue-700 border-blue-100'
                                                    : 'bg-rose-50 text-rose-700 border-rose-100'
                                    ]">
                                        {{
                                            user.accountStatus === ACCOUNT_STATUS.ACTIVE ? t('common.active2') :
                                                user.accountStatus === ACCOUNT_STATUS.LOCKED ? t('dashboardAccounts.locked2') :
                                                    user.accountStatus === ACCOUNT_STATUS.PENDING ? t('dashboardAccounts.pendingActivation') : t('dashboardAccounts.deleted')
                                        }}
                                    </span>
                                    <span v-if="user.accountStatus === ACCOUNT_STATUS.LOCKED && user.lockReason"
                                        class="text-[9px] text-red-500 italic max-w-37.5 truncate flex items-center gap-1 font-semibold"
                                        :title="user.lockReason">
                                        <Lock class="w-2.5 h-2.5" />
                                        {{ t('dashboardAccounts.reasonLockreason', { lockReason: user.lockReason }) }}
                                    </span>
                                </div>
                            </td>
                            <td class="px-6 py-4">
                                <div class="flex items-center gap-1.5 text-xs text-gray-500 font-semibold">
                                    <Clock class="w-3.5 h-3.5 text-gray-400" />
                                    {{ formatDate(user.createdAt) }}
                                </div>
                            </td>
                            <td class="px-6 py-4">
                                <div v-if="user.accountStatus !== ACCOUNT_STATUS.DELETED"
                                    class="flex items-center justify-center gap-2">
                                    <AppIconButton :icon="Pencil" :label="t('dashboardAccounts.editAccount')" variant="brand" size="sm" @click="openEditModal(user)" />
                                    <AppIconButton :variant="user.accountStatus === ACCOUNT_STATUS.LOCKED ? 'brand' : 'neutral'"
                                        :icon="user.accountStatus === ACCOUNT_STATUS.LOCKED ? UserCheck : UserX"
                                        :label="user.accountStatus === ACCOUNT_STATUS.LOCKED ? t('dashboardAccounts.unlockAccount') : t('dashboardAccounts.lockAccount')"
                                        size="sm"
                                        @click="openStatusModal(user)" />
                                    <AppIconButton :icon="Trash2" :label="t('dashboardAccounts.deleteAccount')" variant="danger" size="sm" @click="handleDeleteAccount(user)" />
                                </div>
                                <span v-else
                                    class="text-xs text-rose-500 font-bold italic flex items-center justify-center gap-1">
                                    {{ t('dashboardAccounts.disable') }}
                                </span>
                            </td>
                        </tr>
                        <tr v-if="!isFetching && accountsList.length === 0">
                            <td colspan="8" class="px-6 py-20 text-center text-gray-400">
                                <div class="flex flex-col items-center gap-2">
                                    <ShieldAlert class="w-12 h-12 text-gray-200" />
                                    <p class="font-semibold text-sm">{{ t('dashboardAccounts.noMatchingAccountsFound') }}</p>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Pagination Footer -->
            <div
                class="flex flex-col items-center justify-between gap-4 border-t border-gray-100 bg-gray-50 p-4 sm:flex-row">
                <p class="text-xs font-medium text-gray-500 italic">
                    {{ t('dashboardAccounts.showingValueToValue2Of', { value: totalElements === 0 ? 0 : pagination.page * pagination.size + 1, value2: Math.min((pagination.page + 1) * pagination.size, totalElements), totalElements }) }}
                </p>
                <AppPagination :page="currentPage" :total-pages="pagination.totalPages" :has-next="hasNextPage"
                    :has-prev="hasPrevPage" @next="nextPage" @prev="prevPage" class="mt-0!" />
            </div>
        </div>

        <!-- Modals -->
        <UpdateStatusLockModal :show="isStatusModalOpen" :account="selectedAccount"
            :is-loading="changeStatusMutation.isPending.value" @update="handleUpdateStatus"
            @close="isStatusModalOpen = false" />

        <UpdateAccountModal :show="isEditModalOpen" :account="editingAccount" @success="handleEditSuccess"
            @close="isEditModalOpen = false" />

        <CreateAccountModal :show="isCreateModalOpen" @success="handleCreateSuccess"
            @close="isCreateModalOpen = false" />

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

<style scoped>
input:focus {
    box-shadow: 0 0 0 4px rgba(217, 119, 6, 0.05);
}
</style>
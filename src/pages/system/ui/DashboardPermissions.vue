<script setup lang="ts">
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { ref, computed, watch } from 'vue'
import { KeyRound, Search, Filter, Trash2, Pencil, Plus } from 'lucide-vue-next'
import {
    usePermissionsQuery,
    usePermissionsPagedQuery,
    useCreatePermissionMutation,
    useUpdatePermissionMutation,
    useDeletePermissionMutation
} from '@/entities/permission/api/usePermissions'
import type { PermissionRes, CreatePermissionReq, UpdatePermissionReq } from '@/shared/types/auth/permission.types'
import { notify } from '@/shared/utils/notify'
import CreatePermissionModal from '@/features/permission-manage/ui/CreatePermissionModal.vue'
import UpdatePermissionModal from '@/features/permission-manage/ui/UpdatePermissionModal.vue'
import { usePagination } from '@/shared/composables/common/usePagination'
import { useConfirmDialog } from '@/shared/composables/useConfirmDialog'
import AppPagination from '@/shared/ui/AppPagination.vue'
import ConfirmForm from '@/shared/ui/ConfirmForm.vue'
import { AppDataTable } from '@/shared/ui'
import { useAdminListQuery } from '@/shared/composables/useAdminListQuery'
import { t } from '@/shared/i18n'
import { ROLE_SCOPE_TYPE } from '@/shared/constants/type.constants'
import { enumName } from '@/shared/constants/type.constants'

// Modal State
const isCreateModalOpen = ref(false)
const isUpdateModalOpen = ref(false)
const selectedPermission = ref<PermissionRes | null>(null)

// Pagination & Filtering State
const {
  keyword: searchQuery,
  status: filterScope,
  page: listPage,
  setPage: setListPage,
} = useAdminListQuery('ALL')
const sort = ref('name,asc')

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
    page: listPage.value,
    size: pagination.size,
    sort: sort.value
}))

// Fetch Paged Permissions from Backend
const { data: permissionsData, isLoading: isFetching } = usePermissionsPagedQuery(searchQuery, filterScope, params)

// Fetch All Permissions for accurate global statistics
const { data: allPermissionsData } = usePermissionsQuery()
const allPermissions = computed(() => {
    const d = allPermissionsData.value?.data as any
    if (Array.isArray(d)) return d
    if (d && typeof d === 'object' && 'items' in d && Array.isArray(d.items)) return d.items
    return []
})

const permissionsList = computed(() => permissionsData.value?.data?.items ?? [])
const totalElements = computed(() => permissionsData.value?.data?.totalElements ?? 0)

watch(
    () => permissionsData.value?.data?.totalPages,
    (total) => {
        setTotalPages(total || 0)
        if (pagination.page !== listPage.value) pagination.page = listPage.value
    },
    { immediate: true }
)

watch(listPage, (p) => { pagination.page = p })
watch(() => pagination.page, (p) => { if (p !== listPage.value) setListPage(p) })

// Reset page when searching or changing filter scope (handled by useAdminListQuery)
watch([searchQuery, filterScope], () => {
    pagination.page = 0
})

const filteredPermissions = computed(() => permissionsList.value)

const countScope = (type: number) => {
    return allPermissions.value.filter((p: PermissionRes) => p.scopeType === type).length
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

// Mutations
const createPermissionMutation = useCreatePermissionMutation()
const updatePermissionMutation = useUpdatePermissionMutation()
const deletePermissionMutation = useDeletePermissionMutation()

const handleCreate = async (data: CreatePermissionReq) => {
    createPermissionMutation.mutate(data, {
        onSuccess: () => {
            notify.success(t('notify.success'), t('dashboardPermissions.newPermissionAdded'))
            isCreateModalOpen.value = false
        },
        onError: (err: any) => {
            const msg = err.response?.data?.message || t('dashboardPermissions.somethingWentWrongWhileCreating')
            notify.error(t('notify.error'), msg)
        }
    })
}

const handleUpdate = async (data: UpdatePermissionReq) => {
    if (!selectedPermission.value) return
    updatePermissionMutation.mutate({
        permissionName: selectedPermission.value.name,
        data
    }, {
        onSuccess: () => {
            notify.success(t('notify.success'), t('dashboardPermissions.permissionUpdated'))
            isUpdateModalOpen.value = false
            selectedPermission.value = null
        },
        onError: (err: any) => {
            const msg = err.response?.data?.message || t('dashboardPermissions.somethingWentWrongWhileUpdating')
            notify.error(t('notify.error'), msg)
        }
    })
}

const handleDelete = async (perm: PermissionRes) => {
    const ok = await askConfirm({
        title: t('common.confirmDeletion'),
        description: t('dashboardPermissions.areYouSureYouWant', { name: perm.name }),
        confirmText: t('common.delete'),
        variant: 'danger',
    })
    if (!ok) return
    deletePermissionMutation.mutate(perm.name, {
        onSuccess: () => {
            notify.success(t('notify.success'), t('dashboardPermissions.permissionDeleted'))
        },
        onError: () => {
            notify.error(t('notify.info'), t('dashboardPermissions.thisPermissionIsInUse'))
        }
    })
}

const openEditModal = (perm: PermissionRes) => {
    selectedPermission.value = perm
    isUpdateModalOpen.value = true
}
</script>

<template>
    <div class="p-2 sm:p-6 bg-gray-50 min-h-screen">
        <!-- Header Section -->
        <PageHeader
            :title="t('dashboardPermissions.permissionCatalogue')"
            :description="t('dashboardPermissions.fineGrainedActionsDefinedIn')"
            :icon="KeyRound"
            class="mb-8"
        >
            <template #actions>
                <div class="flex gap-3 mt-4 md:mt-0">
                    <AppButton :icon="Plus" @click="isCreateModalOpen = true">
                        {{ t('createPermission.addANewPermission') }}
                    </AppButton>
                </div>
            </template>
        </PageHeader>

        <!-- Stats Cards -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
            <div class="bg-white p-5 rounded-xl shadow-sm border border-amber-100">
                <div class="text-amber-500 font-semibold mb-1 uppercase text-[10px] tracking-wider">{{ t('dashboardPermissions.totalPermissions') }}</div>
                <div class="text-2xl font-bold text-gray-800">
                    <span v-if="isFetching"
                        class="inline-block w-4 h-4 border-2 border-amber-600 border-t-transparent rounded-full animate-spin"></span>
                    <span v-else>{{ totalElements }}</span>
                </div>
            </div>
            <div class="bg-white p-5 rounded-xl shadow-sm border border-amber-100">
                <div class="text-blue-500 font-semibold mb-1 uppercase text-[10px] tracking-wider">{{ t('dashboardPermissions.systemPermissions') }}</div>
                <div class="text-2xl font-bold text-gray-800">
                    <span v-if="isFetching"
                        class="inline-block w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                    <span v-else>{{ countScope(ROLE_SCOPE_TYPE.SYSTEM) }}</span>
                </div>
            </div>
            <div class="bg-white p-5 rounded-xl shadow-sm border border-amber-100">
                <div class="text-orange-500 font-semibold mb-1 uppercase text-[10px] tracking-wider">{{ t('dashboardPermissions.familyPermissions') }}</div>
                <div class="text-2xl font-bold text-gray-800">
                    <span v-if="isFetching"
                        class="inline-block w-4 h-4 border-2 border-orange-600 border-t-transparent rounded-full animate-spin"></span>
                    <span v-else>{{ countScope(ROLE_SCOPE_TYPE.FAMILY) }}</span>
                </div>
            </div>
            <div class="bg-white p-5 rounded-xl shadow-sm border border-amber-100">
                <div class="text-green-500 font-semibold mb-1 uppercase text-[10px] tracking-wider">{{ t('dashboardPermissions.recentlyUpdated') }}</div>
                <div class="text-2xl font-bold text-gray-800">3</div>
            </div>
        </div>

        <!-- Main Content Container -->
        <AppDataTable
            :loading="isFetching"
            :empty="!isFetching && filteredPermissions.length === 0"
            :empty-title="t('dashboardPermissions.noPermissions')">
            <template #filters>
            <div
                class="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div class="relative w-full md:w-96">
                    <Search class="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input v-model="searchQuery" type="text" :placeholder="t('dashboardPermissions.searchPermissionCodeOrDescription')"
                        class="app-control w-full pl-10" />
                </div>
                <div class="flex items-center gap-3">
                    <div class="flex items-center gap-2 text-sm text-gray-500 border rounded-lg px-3 py-1.5 bg-gray-50">
                        <Filter class="w-4 h-4" />
                        <select v-model="filterScope" class="bg-transparent focus:outline-none cursor-pointer">
                            <option value="ALL">{{ t('dashboardPermissions.allScopes') }}</option>
                            <option :value="ROLE_SCOPE_TYPE.SYSTEM">{{ t('dashboardPermissions.systemScope') }}</option>
                            <option :value="ROLE_SCOPE_TYPE.FAMILY">{{ t('dashboardPermissions.familyScope') }}</option>
                        </select>
                    </div>
                </div>
            </div>
            </template>

            <template #thead>
                        <tr class="bg-amber-50/50 text-amber-900 text-xs font-bold uppercase tracking-widest">
                            <th class="px-6 py-4">{{ t('createPermission.identifierKey') }}</th>
                            <th class="px-6 py-4">{{ t('common.detailedDescription') }}</th>
                            <th class="px-6 py-4">{{ t('common.scope') }}</th>
                            <th class="px-6 py-4 text-center">{{ t('common.action') }}</th>
                        </tr>
            </template>
            <template #tbody>
                        <tr v-for="perm in filteredPermissions" :key="perm.name"
                            class="hover:bg-amber-50/30 transition-colors group">
                            <td class="px-6 py-4">
                                <code
                                    class="px-2 py-1 bg-gray-100 text-pink-600 rounded text-xs font-mono font-bold border border-gray-200">
                                {{ perm.name }}
                                </code>
                            </td>
                            <td class="px-6 py-4">
                                <span
                                    class="text-sm text-gray-700 leading-relaxed">{{ perm.description || t('dashboardPermissions.noDescription') }}</span>
                            </td>
                            <td class="px-6 py-4">
                                <span :class="[
                                    'px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-widest border',
                                    perm.scopeType === ROLE_SCOPE_TYPE.SYSTEM
                                        ? 'bg-blue-50 text-blue-600 border-blue-100'
                                        : 'bg-orange-50 text-orange-600 border-orange-100'
                                ]">
                                    {{ enumName(ROLE_SCOPE_TYPE, perm.scopeType) }}
                                </span>
                            </td>
                            <td class="px-6 py-4">
                                <div
                                    class="flex items-center justify-center gap-2">
                                    <AppIconButton :icon="Pencil" :label="t('dashboardPermissions.editPermission')" variant="brand" size="sm" @click="openEditModal(perm)" />
                                    <AppIconButton :icon="Trash2" :label="t('dashboardPermissions.deletePermission')" variant="danger" size="sm" @click="handleDelete(perm)" />
                                </div>
                            </td>
                        </tr>
            </template>
        </AppDataTable>

            <!-- Pagination Footer -->
            <div
                class="p-4 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 rounded-xl border border-amber-100">
                <p class="text-xs font-medium text-gray-500 italic">
                    {{ t('common.showingValueToValue2Of', { value: totalElements === 0 ? 0 : pagination.page * pagination.size + 1, value2: Math.min((pagination.page + 1) * pagination.size, totalElements), totalElements }) }}
                </p>
                <AppPagination :page="currentPage" :total-pages="pagination.totalPages" :has-next="hasNextPage"
                    :has-prev="hasPrevPage" @next="nextPage" @prev="prevPage" class="!mt-0" />
            </div>
    </div>

    <!-- Modals -->
    <CreatePermissionModal :show="isCreateModalOpen" :is-loading="createPermissionMutation.isPending.value"
        @create="handleCreate" @close="isCreateModalOpen = false" />

    <UpdatePermissionModal :show="isUpdateModalOpen" :permission="selectedPermission"
        :is-loading="updatePermissionMutation.isPending.value" @update="handleUpdate"
        @close="isUpdateModalOpen = false" />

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
</template>

<style scoped>
/* Hiệu ứng focus nhẹ cho input */
input:focus {
    box-shadow: 0 0 0 4px rgba(217, 119, 6, 0.05);
}
</style>
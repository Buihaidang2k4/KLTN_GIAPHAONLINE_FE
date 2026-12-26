<script setup lang="ts">
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { ref, computed, watch } from 'vue'
import { ShieldCheck, Search, Key, Trash2, Filter, UserSquare, ShieldAlert, Pencil, Plus } from 'lucide-vue-next'
import {
    useRolesQuery,
    useCreateRoleMutation,
    useAddPermissionMutation,
    useRemovePermissionMutation,
    useDeleteRoleMutation
} from '@/entities/user/api/useRoles'
import { usePagination } from '@/shared/composables/common/usePagination'
import { useConfirmDialog } from '@/shared/composables/useConfirmDialog'
import AppPagination from '@/shared/ui/AppPagination.vue'
import ConfirmForm from '@/shared/ui/ConfirmForm.vue'
import CreateRoleModal from '@/features/role-manage/ui/CreateRoleModal.vue'
import UpdateRoleModal from '@/features/role-manage/ui/UpdateRoleModal.vue'
import { notify } from '@/shared/utils/notify'
import type { RoleRes, CreateRoleReq, UpdateRoleReq } from '@/shared/types/auth/role.types'
import { t } from '@/shared/i18n'
import { ROLE_SCOPE_TYPE, type RoleScopeType } from '@/shared/constants/type.constants'
import { enumName } from '@/shared/constants/type.constants'

const searchQuery = ref('')
const filterScope = ref('ALL')
const sort = ref('name,asc')

// Modal state
const isCreateModalOpen = ref(false)
const isUpdateModalOpen = ref(false)
const selectedRole = ref<RoleRes | null>(null)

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

// Fetch Paged Roles from Backend
const { data: rolesData, isLoading: isFetching } = useRolesQuery(searchQuery, filterScope, params)

// Fetch All Roles for accurate global statistics
const { data: allRolesData } = useRolesQuery('', 'ALL', computed(() => ({ page: 0, size: 1000, sort: 'name,asc' })))
const allRoles = computed(() => allRolesData.value?.data?.items ?? [])
const globalTotalRoles = computed(() => allRoles.value.length)

const rolesList = computed(() => rolesData.value?.data?.items ?? [])
const totalElements = computed(() => rolesData.value?.data?.totalElements ?? 0)

watch(
    () => rolesData.value?.data?.totalPages,
    (total) => setTotalPages(total || 0),
    { immediate: true }
)

// Reset page when searching or changing filter scope
watch([searchQuery, filterScope], () => {
    pagination.page = 0
})

const filteredRoles = computed(() => rolesList.value)

const countScope = (type: RoleScopeType) => {
    return allRoles.value.filter(r => r.scopeType === type).length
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
const createRoleMutation = useCreateRoleMutation()
const deleteRoleMutation = useDeleteRoleMutation()
const addPermissionMutation = useAddPermissionMutation()
const removePermissionMutation = useRemovePermissionMutation()

const handleCreate = async (data: CreateRoleReq) => {
    createRoleMutation.mutate(data, {
        onSuccess: () => {
            notify.success(t('notify.success'), t('dashboardRoles.newRoleCreated'))
            isCreateModalOpen.value = false
        },
        onError: (err: any) => {
            const msg = err.response?.data?.message || t('dashboardRoles.somethingWentWrongWhileCreating')
            notify.error(t('notify.error'), msg)
        }
    })
}

/** So sánh quyền cũ và mới rồi chỉ gọi API thêm hoặc gỡ phần thay đổi. */
const handleUpdate = async (data: UpdateRoleReq) => {
    if (!selectedRole.value) return

    const roleName = selectedRole.value.name
    const oldPerms = selectedRole.value.permissions ? selectedRole.value.permissions.map(p => p.name) : []
    const newPerms = data.permissions

    const added = newPerms.filter(p => !oldPerms.includes(p))
    const removed = oldPerms.filter(p => !newPerms.includes(p))

    try {
        // Execute add permissions
        if (added.length > 0) {
            await addPermissionMutation.mutateAsync({
                roleName,
                data: {
                    description: data.description,
                    permissions: added
                }
            })
        }

        // Execute remove permissions
        if (removed.length > 0) {
            await removePermissionMutation.mutateAsync({
                roleName,
                data: {
                    description: data.description,
                    permissions: removed
                }
            })
        }

        notify.success(t('notify.success'), t('dashboardRoles.roleAndPermissionsUpdated'))
        isUpdateModalOpen.value = false
        selectedRole.value = null
    } catch (err: any) {
        const msg = err.response?.data?.message || t('dashboardPermissions.somethingWentWrongWhileUpdating')
        notify.error(t('notify.error'), msg)
    }
}

const handleDelete = async (role: RoleRes) => {
    const ok = await askConfirm({
        title: t('common.confirmDeletion'),
        description: t('dashboardRoles.areYouSureYouWant', { name: role.name }),
        confirmText: t('common.delete'),
        variant: 'danger',
    })
    if (!ok) return

    if (role.permissions?.length > 0) {
        notify.error(t('notify.info'), t('dashboardRoles.thisRoleHasPermissionsOr'))
        return
    }

    deleteRoleMutation.mutate(role.name, {
        onSuccess: () => {
            notify.success(t('notify.success'), t('dashboardRoles.roleDeleted'))
        },
        onError: (err: any) => {
            const msg = err.response?.data?.message || t('dashboardRoles.somethingWentWrongWhileDeleting')
            notify.error(t('notify.error'), msg)
        }
    })
}

const openEditModal = (role: RoleRes) => {
    selectedRole.value = role
    isUpdateModalOpen.value = true
}
</script>

<template>
    <div class="p-2 sm:p-6 bg-gray-50 min-h-screen">
        <!-- Header Section -->
        <PageHeader
            :title="t('dashboardRoles.rolePermissionManagement')"
            :description="t('dashboardRoles.setUpPermissionGroupsFor')"
            :icon="ShieldCheck"
            class="mb-8"
        >
            <template #actions>
                <div class="flex gap-3 mt-4 md:mt-0">
                    <AppButton :icon="Plus" @click="isCreateModalOpen = true">
                        {{ t('createRole.createRole') }}
                    </AppButton>
                </div>
            </template>
        </PageHeader>

        <!-- Stats Cards -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
            <div class="bg-white p-5 rounded-xl shadow-sm border border-amber-100">
                <div class="text-amber-500 font-semibold mb-1 uppercase text-[10px] tracking-wider text-xs">{{ t('dashboardRoles.totalRoles') }}</div>
                <div class="text-2xl font-bold text-gray-800">
                    <span v-if="isFetching"
                        class="inline-block w-4 h-4 border-2 border-amber-600 border-t-transparent rounded-full animate-spin"></span>
                    <span v-else>{{ globalTotalRoles }}</span>
                </div>
            </div>
            <div class="bg-white p-5 rounded-xl shadow-sm border border-amber-100">
                <div class="text-blue-500 font-semibold mb-1 uppercase text-[10px] tracking-wider text-xs">{{ t('common.systemSystem') }}</div>
                <div class="text-2xl font-bold text-gray-800">
                    <span v-if="isFetching"
                        class="inline-block w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                    <span v-else>{{ countScope(ROLE_SCOPE_TYPE.SYSTEM) }}</span>
                </div>
            </div>
            <div class="bg-white p-5 rounded-xl shadow-sm border border-amber-100">
                <div class="text-orange-500 font-semibold mb-1 uppercase text-[10px] tracking-wider text-xs">{{ t('common.familyFamily') }}</div>
                <div class="text-2xl font-bold text-gray-800">
                    <span v-if="isFetching"
                        class="inline-block w-4 h-4 border-2 border-orange-600 border-t-transparent rounded-full animate-spin"></span>
                    <span v-else>{{ countScope(ROLE_SCOPE_TYPE.FAMILY) }}</span>
                </div>
            </div>
            <div class="bg-white p-5 rounded-xl shadow-sm border border-amber-100">
                <div class="text-green-500 font-semibold mb-1 uppercase text-[10px] tracking-wider text-xs">{{ t('dashboardRoles.operatingScope') }}</div>
                <div class="text-2xl font-bold text-gray-800"></div>
            </div>
        </div>

        <!-- Main Table Container -->
        <div class="bg-white rounded-xl shadow-sm border border-amber-100 overflow-hidden">
            <!-- Toolbar -->
            <div
                class="p-4 border-b border-gray-100 flex flex-col md:flex-row gap-4 items-center justify-between bg-white">
                <div class="relative w-full md:w-96">
                    <Search class="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input v-model="searchQuery" type="text" :placeholder="t('dashboardRoles.searchRoleNameOrDescription')"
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

            <!-- Table -->
            <div class="overflow-x-auto">
                <table v-stack-table class="w-full text-left">
                    <thead>
                        <tr class="bg-amber-50/50 text-amber-900 text-xs font-bold uppercase tracking-widest">
                            <th class="px-6 py-4 w-1/4">{{ t('createRole.roleNameKey') }}</th>
                            <th class="px-6 py-4 w-1/3">{{ t('common.detailedDescription') }}</th>
                            <th class="px-6 py-4 w-1/6 text-center">{{ t('dashboardRoles.scope') }}</th>
                            <th class="px-6 py-4 w-1/6 text-center">{{ t('dashboardRoles.permissions') }}</th>
                            <th class="px-6 py-4 text-center">{{ t('common.action') }}</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100">
                        <tr v-for="role in filteredRoles" :key="role.name"
                            class="hover:bg-amber-50/30 transition-colors group">
                            <td class="px-6 py-4">
                                <div class="flex items-center gap-3">
                                    <div
                                        class="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700 shadow-sm border border-amber-200">
                                        <UserSquare class="w-5 h-5" />
                                    </div>
                                    <code
                                        class="px-2 py-1 bg-gray-100 text-brand rounded text-xs font-mono font-bold border border-gray-200">
                                    {{ role.name }}
                                    </code>
                                </div>
                            </td>
                            <td class="px-6 py-4">
                                <span
                                    class="text-sm text-gray-700 leading-relaxed">{{ role.description || t('familyTreeContainer.noDescription') }}</span>
                            </td>
                            <td class="px-6 py-4 text-center">
                                <span :class="[
                                    'px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-widest border inline-block',
                                    role.scopeType === ROLE_SCOPE_TYPE.SYSTEM
                                        ? 'bg-blue-50 text-blue-600 border-blue-100'
                                        : 'bg-orange-50 text-orange-600 border-orange-100'
                                ]">
                                    {{ enumName(ROLE_SCOPE_TYPE, role.scopeType) }}
                                </span>
                            </td>
                            <td class="px-6 py-4 text-center">
                                <div
                                    class="flex items-center justify-center gap-1.5 text-xs font-bold text-gray-600 bg-gray-100 rounded-full py-1 px-3 w-fit mx-auto border border-gray-200">
                                    <Key class="w-3 h-3 text-amber-500" />
                                    {{ role.permissions ? role.permissions.length : 0 }}
                                </div>
                            </td>
                            <td class="px-6 py-4">
                                <div
                                    class="flex items-center justify-center gap-2">
                                    <AppIconButton :icon="Pencil" :label="t('dashboardRoles.editRole')" variant="brand" size="sm" @click="openEditModal(role)" />
                                    <AppIconButton
                                        :icon="Trash2"
                                        :label="t('dashboardRoles.deleteRole')"
                                        variant="danger"
                                        size="sm"
                                        v-if="role.name !== 'SYSTEM_ADMIN'"
                                        @click="handleDelete(role)" />
                                </div>
                            </td>
                        </tr>
                        <tr v-if="filteredRoles.length === 0">
                            <td colspan="5" class="px-6 py-20 text-center text-gray-400">
                                <div class="flex flex-col items-center gap-2">
                                    <ShieldAlert class="w-12 h-12 text-gray-200" />
                                    <p>{{ t('dashboardRoles.noMatchingRolesFound') }}</p>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Pagination Footer -->
            <div
                class="p-4 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p class="text-xs font-medium text-gray-500 italic">
                    {{ t('dashboardRoles.showingValueToValue2Of', { value: totalElements === 0 ? 0 : pagination.page * pagination.size + 1, value2: Math.min((pagination.page + 1) * pagination.size, totalElements), totalElements }) }}
                </p>
                <AppPagination :page="currentPage" :total-pages="pagination.totalPages" :has-next="hasNextPage"
                    :has-prev="hasPrevPage" @next="nextPage" @prev="prevPage" class="!mt-0" />
            </div>
        </div>
    </div>

    <!-- Modals -->
    <CreateRoleModal :show="isCreateModalOpen" :is-loading="createRoleMutation.isPending.value" @create="handleCreate"
        @close="isCreateModalOpen = false" />

    <UpdateRoleModal :show="isUpdateModalOpen" :role="selectedRole"
        :is-loading="addPermissionMutation.isPending.value || removePermissionMutation.isPending.value"
        @update="handleUpdate" @close="isUpdateModalOpen = false" />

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
code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
}

input:focus {
    box-shadow: 0 0 0 4px rgba(217, 119, 6, 0.05);
}
</style>
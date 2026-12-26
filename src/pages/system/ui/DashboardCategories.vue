<script setup lang="ts">
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { computed, ref, watch } from 'vue'
import { FolderTree, Plus, Search, Hash, Pencil, Trash2 } from 'lucide-vue-next'
import {
    useArticleCategoriesQuery,
    useDeleteArticleCategoryMutation
} from '@/entities/article/api/useArticleCategory'
import { usePagination } from '@/shared/composables/common/usePagination'
import { useConfirmDialog } from '@/shared/composables/useConfirmDialog'
import AppPagination from '@/shared/ui/AppPagination.vue'
import ConfirmForm from '@/shared/ui/ConfirmForm.vue'
import { AppDataTable } from '@/shared/ui'
import { useAdminListQuery } from '@/shared/composables/useAdminListQuery'
import CreateArticleCategoryModal from '@/features/post-category-manage/ui/CreateArticleCategoryModal.vue'
import UpdateArticleCategoryModal from '@/features/post-category-manage/ui/UpdateArticleCategoryModal.vue'
import type { ArticleCategoryRes } from '@/shared/types/article-category/article-category.types'
import { t, localeTag } from '@/shared/i18n'

const {
    keyword,
    keywordDebounced,
    page: listPage,
    setPage: setListPage,
} = useAdminListQuery()

const {
    pagination,
    currentPage,
    hasNextPage,
    hasPrevPage,
    nextPage,
    prevPage,
    setTotalPages
} = usePagination(10, 0)

const queryParams = computed(() => ({
    page: listPage.value,
    size: pagination.size,
    sort: 'displayOrder,asc',
    keyword: keywordDebounced.value
}))


const { data: categoryData, isFetching } = useArticleCategoriesQuery(queryParams)
const { mutate: deleteCategory } = useDeleteArticleCategoryMutation()

const categories = computed(() => categoryData.value?.data ?? {
    page: pagination.page,
    size: pagination.size,
    totalElements: 0,
    totalPages: 0,
    first: true,
    last: true,
    hasNext: false,
    hasPrevious: false,
    sortBy: 'displayOrder',
    sortDirection: 'ASC',
    items: []
})
const totalElements = computed(() => categories.value.totalElements || 0)

watch(
    () => categoryData.value?.data?.totalPages,
    (total) => {
        setTotalPages(total || 0)
        if (pagination.page !== listPage.value) pagination.page = listPage.value
    },
    { immediate: true }
)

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

const isCreateModalOpen = ref(false)
const isUpdateModalOpen = ref(false)
const selectedCategory = ref<ArticleCategoryRes | null>(null)

const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString(localeTag())
}

const openCreateModal = () => {
    isCreateModalOpen.value = true
}

const openUpdateModal = (category: ArticleCategoryRes) => {
    selectedCategory.value = category
    isUpdateModalOpen.value = true
}

const closeUpdateModal = () => {
    isUpdateModalOpen.value = false
    selectedCategory.value = null
}

const confirmDelete = async (cat: ArticleCategoryRes) => {
    const ok = await askConfirm({
        title: t('common.confirmDeletion'),
        description: t('dashboardCategories.areYouSureYouWant', { name: cat.name }),
        confirmText: t('common.delete'),
        variant: 'danger',
    })
    if (!ok) return
    deleteCategory(cat.articleCategoryId)
}
</script>


<template>
    <div class="p-2 sm:p-6 bg-slate-50 min-h-screen text-slate-900">
        <!-- Header Page -->
        <PageHeader
            :title="t('dashboardCategories.articleCategoryManagement')"
            :description="t('dashboardCategories.createAndConfigureNewsGroups')"
            :icon="FolderTree"
            class="mb-6"
        >
            <template #actions>
                <AppButton :icon="Plus" @click="openCreateModal">
                    {{ t('familyTreeContainer.addCategory') }}
                </AppButton>
            </template>
        </PageHeader>

        <!-- Filter & Search Bar -->
        <AppDataTable
            :loading="isFetching"
            :empty="!categories.items.length"
            :empty-title="t('dashboardCategories.noArticleCategoriesYet')"
            class="mb-6"
        >
            <template #filters>
                <div class="flex flex-col md:flex-row gap-4 items-center">
                    <div class="relative flex-1 w-full">
                        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input v-model="keyword" type="text" :placeholder="t('dashboardCategories.searchCategoryNameOrSlug')"
                            class="app-control w-full pl-10" />
                    </div>
                    <div class="flex items-center gap-2 w-full md:w-auto">
                        <select
                            class="app-control flex-1">
                            <option>{{ t('common.allStatuses') }}</option>
                            <option>{{ t('familyPosts.showing') }}</option>
                            <option>{{ t('dashboardCategories.hidden') }}</option>
                        </select>
                    </div>
                </div>
            </template>

            <template #thead>
                <tr
                    class="bg-slate-50 text-[11px] text-slate-400 font-black uppercase tracking-widest border-b border-slate-200">
                    <th class="px-6 py-4 w-16 text-center">ID</th>
                    <th class="px-6 py-4">{{ t('common.categoryName') }}</th>
                    <th class="px-6 py-4">{{ t('dashboardCategories.pathSlug') }}</th>
                    <th class="px-6 py-4 text-center">{{ t('common.displayOrder') }}</th>
                    <th class="px-6 py-4">{{ t('common.createdOn') }}</th>
                    <th class="px-6 py-4 text-right">{{ t('common.action') }}</th>
                </tr>
            </template>

            <template #tbody>
                <tr v-for="cat in categories.items" :key="cat.articleCategoryId"
                    class="hover:bg-slate-50/50 transition-colors group">
                    <td class="px-6 py-4 text-center">
                        <span class="text-xs font-mono font-bold text-slate-400">#{{ cat.articleCategoryId
                        }}</span>
                    </td>
                    <td class="px-6 py-4">
                        <div class="flex items-center gap-3">
                            <div
                                class="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
                                <Hash class="w-4 h-4" />
                            </div>
                            <span class="text-sm font-bold text-slate-700">{{ cat.name }}</span>
                        </div>
                    </td>
                    <td class="px-6 py-4">
                        <span
                            class="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-100">
                            {{ cat.slug }}
                        </span>
                    </td>
                    <td class="px-6 py-4 text-center">
                        <span class="text-sm font-bold text-slate-600">{{ cat.displayOrder }}</span>
                    </td>
                    <td class="px-6 py-4">
                        <div class="flex flex-col">
                            <span
                                class="text-xs font-bold text-slate-700">{{ formatDate(cat.createdAt) }}</span>
                            <span class="text-[10px] text-slate-400 italic">{{ t('dashboardCategories.byAdmin') }}</span>
                        </div>
                    </td>
                    <td class="px-6 py-4 text-right">
                        <div class="flex justify-end gap-2">
                            <AppIconButton :icon="Pencil" :label="t('familyPostCategory.editCategory')" variant="brand" size="sm" @click="openUpdateModal(cat)" />
                            <AppIconButton :icon="Trash2" :label="t('familyPostCategory.deleteCategory')" variant="danger" size="sm" @click="confirmDelete(cat)" />
                        </div>
                    </td>
                </tr>
            </template>
        </AppDataTable>

        <!-- Pagination Footer -->
        <div
            class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p class="text-xs font-medium text-slate-500 italic">
                {{ t('common.showingValueToValue2Of', { value: totalElements === 0 ? 0 : listPage * pagination.size + 1, value2: Math.min((listPage + 1) * pagination.size, totalElements), totalElements }) }}
            </p>
            <AppPagination :page="currentPage" :total-pages="pagination.totalPages" :has-next="hasNextPage"
                :has-prev="hasPrevPage" @next="() => { nextPage(); setListPage(pagination.page) }"
                @prev="() => { prevPage(); setListPage(pagination.page) }" class="!mt-0" />
        </div>

        <CreateArticleCategoryModal :show="isCreateModalOpen" :default-display-order="categories.items.length + 1"
            @close="isCreateModalOpen = false" @success="isCreateModalOpen = false" />

        <UpdateArticleCategoryModal :show="isUpdateModalOpen" :category="selectedCategory" @close="closeUpdateModal"
            @success="closeUpdateModal" />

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
/* Custom style for clean table borders */
table {
    border-collapse: separate;
    border-spacing: 0;
}
</style>

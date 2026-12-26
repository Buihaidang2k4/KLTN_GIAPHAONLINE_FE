<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { refDebounced } from '@vueuse/core'
import { Calendar, Eye, FileText, Filter, Newspaper, Pencil, Plus, Search, Trash2, User } from 'lucide-vue-next'
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import AppBadge from '@/shared/ui/AppBadge.vue'
import AppPagination from '@/shared/ui/AppPagination.vue'
import ConfirmForm from '@/shared/ui/ConfirmForm.vue'
import QueryState from '@/shared/ui/QueryState.vue'
import { useFamilyStore } from '@/entities/family/model/useFamilyStore'
import { useFamilyPermissions } from '@/entities/family/model/useFamilyPermissions'
import { useDeleteFamilyPostMutation, useFamilyPostsQuery } from '@/entities/article/api/useFamilyPost'
import { useFamilyPostCategoriesByFamilyQuery } from '@/entities/article/api/useFamilyPostCategory'
import { usePagination } from '@/shared/composables/common/usePagination'
import { useConfirmDialog } from '@/shared/composables/useConfirmDialog'
import { formatDateTime } from '@/shared/utils/format-date'
import { getApiErrorMessage } from '@/shared/utils/get-api-error-message'
import type { FamilyPostRes, FamilyPostStatus } from '@/shared/types/family/post.types'
import { t } from '@/shared/i18n'
import { FAMILY_POST_STATUS } from '@/shared/constants/type.constants'

const router = useRouter()
const familyStore = useFamilyStore()
const familyId = computed(() => familyStore.currentFamilyId)
const { canManagePost } = useFamilyPermissions(familyId)

const searchQuery = ref('')
const keyword = refDebounced(computed(() => searchQuery.value.trim()), 300)
const selectedCategory = ref<number | null>(null)
const selectedStatus = ref<FamilyPostStatus | null>(null)

const {
  pagination,
  currentPage,
  hasNextPage,
  hasPrevPage,
  nextPage,
  prevPage,
  setTotalPages
} = usePagination(10, 0)

// Đổi điều kiện lọc thì về trang đầu ngay, trước khi truy vấn chạy với trang cũ
watch([keyword, selectedCategory, selectedStatus], () => { pagination.page = 0 }, { flush: 'sync' })
watch(familyId, () => {
  pagination.page = 0
  searchQuery.value = ''
  selectedCategory.value = null
  selectedStatus.value = null
}, { flush: 'sync' })

const filter = computed(() => ({
  page: pagination.page,
  size: pagination.size,
  keyword: keyword.value,
  categoryId: selectedCategory.value,
  status: selectedStatus.value
}))

const { data: postsData, isLoading, error } = useFamilyPostsQuery(familyId, filter)
const posts = computed(() => postsData.value?.data?.items ?? [])
const totalElements = computed(() => postsData.value?.data?.totalElements ?? 0)
const isFiltering = computed(() => !!keyword.value || selectedCategory.value !== null || selectedStatus.value !== null)

watch(() => postsData.value?.data?.totalPages, total => {
  if (total === undefined) return
  setTotalPages(total)
  // Xoá bài cuối cùng của trang cuối thì lùi về trang trước
  if (pagination.page > 0 && pagination.page >= total) pagination.page = Math.max(total - 1, 0)
}, { immediate: true })

const { data: categoriesData } = useFamilyPostCategoriesByFamilyQuery(familyId, null, { page: 0, size: 100 })
const categories = computed(() => categoriesData.value?.data?.items ?? [])

const STATUS_DETAILS: Record<FamilyPostStatus, { label: string, tone: 'success' | 'neutral' | 'warning' | 'danger' }> = {
  [FAMILY_POST_STATUS.PUBLISHED]: { label: t('familyPosts.published'), tone: 'success' },
  [FAMILY_POST_STATUS.DRAFT]: { label: t('common.draft'), tone: 'neutral' },
  [FAMILY_POST_STATUS.ARCHIVED]: { label: t('common.storage'), tone: 'warning' },
  [FAMILY_POST_STATUS.HIDDEN]: { label: t('familyPosts.hidden'), tone: 'danger' }
}

const openCreate = () => router.push({ name: 'FamilyPostEditor' })
const openEdit = (postId: number) => router.push({ name: 'FamilyPostEditor', params: { postId } })

const openView = (postId: number) => router.push({ name: 'FamilyNewsDetail', params: { postId } })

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

const { mutate: deletePost } = useDeleteFamilyPostMutation()

const handleDelete = async (post: FamilyPostRes) => {
  const ok = await askConfirm({
    title: t('common.confirmDeletion'),
    description: t('familyPosts.areYouSureYouWant', { title: post.title }),
    confirmText: t('common.delete'),
    variant: 'danger',
  })
  if (!ok || !familyId.value) return
  deletePost({ familyId: familyId.value, postId: post.familyPostId })
}
</script>

<template>
  <div class="p-4 md:p-6 bg-surface min-h-screen text-ink">
    <div class="max-w-350 mx-auto space-y-6">
      <PageHeader
          :title="t('familyPosts.postManagement')"
          :description="t('familyPosts.allContentSharedWithinThe')"
          :icon="FileText"
      >
          <template #actions>
              <AppButton :icon="Newspaper" variant="secondary" @click="router.push({ name: 'FamilyNews' })">
                  {{ t('news.title') }}
              </AppButton>
              <AppButton v-if="canManagePost" :icon="Plus" @click="openCreate">
                  {{ t('familyPosts.createNewPost') }}
              </AppButton>
          </template>
      </PageHeader>

      <!-- Tìm kiếm và lọc -->
      <div class="app-card p-4 flex flex-col md:flex-row gap-4 items-center">
        <div class="relative flex-1 w-full">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" :size="18" />
          <input v-model="searchQuery" type="search" :aria-label="t('familyPosts.searchKeyword')"
            :placeholder="t('familyPosts.searchByTitleOrAuthor')" class="app-control w-full pl-10" />
        </div>
        <div class="flex items-center gap-2 w-full md:w-auto">
          <Filter class="text-ink-muted" :size="18" />
          <select v-model="selectedCategory" :aria-label="t('familyPostEditor.category')" class="app-control flex-1 md:w-56">
            <option :value="null">{{ t('familyPosts.allCategories') }}</option>
            <option v-for="category in categories" :key="category.categoryId" :value="category.categoryId">
              {{ category.name }}
            </option>
          </select>
          <select v-model="selectedStatus" :aria-label="t('common.status2')" class="app-control flex-1 md:w-44">
            <option :value="null">{{ t('news.allStatuses') }}</option>
            <option v-for="(detail, value) in STATUS_DETAILS" :key="value" :value="Number(value)">{{ detail.label }}</option>
          </select>
        </div>
      </div>

      <QueryState
          :loading="isLoading"
          :error="error ? getApiErrorMessage(error) : null"
          :empty="posts.length === 0"
          :empty-title="isFiltering ? t('familyPosts.noMatchingPosts') : t('familyPosts.noPostsYet')"
          :empty-description="isFiltering ? t('familyPosts.tryAnotherKeywordOrCategory') : t('familyPosts.yourFamilysPostsWillAppear')"
      >
        <div class="app-card overflow-hidden">
          <div class="overflow-x-auto">
            <table v-stack-table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-surface-muted/60 border-b border-line text-ink-muted uppercase text-[11px] font-bold tracking-wider">
                  <th class="px-4 py-4">{{ t('familyPosts.postTitle') }}</th>
                  <th class="px-4 py-4">{{ t('familyPostEditor.category') }}</th>
                  <th class="px-4 py-4">{{ t('familyPosts.author') }}</th>
                  <th class="px-4 py-4">{{ t('familyPosts.postedOn') }}</th>
                  <th class="px-4 py-4 text-center">{{ t('common.status2') }}</th>
                  <th class="px-4 py-4 text-right">{{ t('common.actions') }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-line/60">
                <tr v-for="post in posts" :key="post.familyPostId" class="hover:bg-brand-soft/30 transition-colors">
                  <td class="px-4 py-4">
                    <button type="button" class="flex items-center gap-3 text-left cursor-pointer group"
                      @click="openView(post.familyPostId)">
                      <img v-if="post.thumbnailUrl" :src="post.thumbnailUrl" alt=""
                        class="size-11 shrink-0 rounded-lg object-cover border border-line" />
                      <span class="flex min-w-0 max-w-56 flex-col 2xl:max-w-90">
                        <span class="truncate font-bold text-sm group-hover:text-brand transition-colors">{{ post.title }}</span>
                        <span v-if="post.excerpt" class="truncate text-xs text-ink-muted">{{ post.excerpt }}</span>
                      </span>
                    </button>
                  </td>
                  <td class="px-4 py-4">
                    <span v-if="post.categoryName"
                      class="rounded-lg border border-line bg-surface-muted px-2.5 py-1 text-[11px] font-bold">
                      {{ post.categoryName }}
                    </span>
                    <span v-else class="text-xs text-ink-muted">{{ t('familyPostEditor.uncategorised') }}</span>
                  </td>
                  <td class="px-4 py-4">
                    <span class="flex items-center gap-2 text-sm font-medium">
                      <User :size="14" class="text-ink-muted" />
                      {{ post.createdByAccountName ?? '—' }}
                    </span>
                  </td>
                  <td class="px-4 py-4 text-[13px] text-ink-muted">
                    <span v-if="post.publishedAt" class="flex items-center gap-1 font-medium">
                      <Calendar :size="12" /> {{ formatDateTime(post.publishedAt) }}
                    </span>
                    <span v-else>{{ t('familyPosts.notPublished') }}</span>
                  </td>
                  <td class="px-4 py-4 text-center">
                    <AppBadge :tone="STATUS_DETAILS[post.status].tone">{{ STATUS_DETAILS[post.status].label }}</AppBadge>
                  </td>
                  <td class="px-4 py-4">
                    <div class="flex items-center justify-end gap-2">
                      <AppIconButton :icon="Eye" :label="t('familyPosts.viewPost')" variant="brand" size="sm" @click="openView(post.familyPostId)" />
                      <template v-if="canManagePost">
                        <AppIconButton :icon="Pencil" :label="t('familyPosts.editPost')" variant="brand" size="sm" @click="openEdit(post.familyPostId)" />
                        <AppIconButton :icon="Trash2" :label="t('familyPosts.deletePost')" variant="danger" size="sm" @click="handleDelete(post)" />
                      </template>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="px-4 py-4 bg-surface-muted/40 border-t border-line">
            <p class="text-sm text-ink-muted font-medium">
              {{ t('familyPosts.showing') }} <span class="text-ink font-bold">{{ posts.length }}</span>
              {{ t('familyPosts.of') }} <span class="text-ink font-bold">{{ totalElements }}</span> {{ t('familyPosts.posts') }}
            </p>
          </div>
        </div>

        <AppPagination :page="currentPage" :total-pages="pagination.totalPages" :has-next="hasNextPage"
          :has-prev="hasPrevPage" @next="nextPage" @prev="prevPage" />
      </QueryState>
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

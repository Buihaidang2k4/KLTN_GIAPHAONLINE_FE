<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDebounceFn } from '@vueuse/core'
import { FileText, Newspaper, Plus, Settings2 } from 'lucide-vue-next'
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppPagination from '@/shared/ui/AppPagination.vue'
import QueryState from '@/shared/ui/QueryState.vue'
import { useFamilyStore } from '@/entities/family/model/useFamilyStore'
import { useFamilyPermissions } from '@/entities/family/model/useFamilyPermissions'
import { useFamilyPostsQuery } from '@/entities/article/api/useFamilyPost'
import { useFamilyPostCategoriesByFamilyQuery } from '@/entities/article/api/useFamilyPostCategory'
import { FAMILY_POST_STATUS } from '@/shared/constants/type.constants'
import { formatDateTime } from '@/shared/utils/format-date'
import { getApiErrorMessage } from '@/shared/utils/get-api-error-message'
import { t } from '@/shared/i18n'

const PAGE_SIZE = 9

const route = useRoute()
const router = useRouter()
const familyStore = useFamilyStore()
const familyId = computed(() => familyStore.currentFamilyId)
const { canManagePost } = useFamilyPermissions(familyId)

// Bộ lọc nằm trên URL để quay lại từ bài viết vẫn đúng chỗ
const keyword = computed(() => String(route.query.q ?? ''))
const categoryId = computed(() => Number(route.query.category) || null)
const page = computed(() => Math.max((Number(route.query.page) || 1) - 1, 0))
const setQuery = (patch: Record<string, string | number | null>) => {
    const query: Record<string, string> = {}
    for (const [key, value] of Object.entries({ ...route.query, page: null, ...patch })) {
        if (value) query[key] = String(value)
    }
    router.replace({ query })
}

const keywordInput = ref(keyword.value)
watch(keyword, (value) => {
    if (value !== keywordInput.value.trim()) keywordInput.value = value
})
const applyKeyword = useDebounceFn(() => setQuery({ q: keywordInput.value.trim() }), 300)
// Danh mục của dòng họ cũ không dùng được cho dòng họ mới
watch(familyId, (_, previous) => previous && router.replace({ query: {} }))

const filter = computed(() => ({
    page: page.value,
    size: PAGE_SIZE,
    keyword: keyword.value,
    categoryId: categoryId.value,
    status: FAMILY_POST_STATUS.PUBLISHED,
    sort: 'publishedAt,desc',
}))
const { data, isLoading, error } = useFamilyPostsQuery(familyId, filter)
const posts = computed(() => data.value?.data?.items ?? [])
const totalPages = computed(() => data.value?.data?.totalPages ?? 1)
/** Bài mới nhất được làm lớn ở trang đầu khi không lọc. */
const featured = computed(() => (!page.value && !keyword.value && !categoryId.value ? posts.value[0] : undefined))
const others = computed(() => (featured.value ? posts.value.slice(1) : posts.value))

const { data: categoriesData } = useFamilyPostCategoriesByFamilyQuery(familyId, null, { page: 0, size: 100 })
const categories = computed(() => categoriesData.value?.data?.items ?? [])

const linkTo = (postId: number) => ({ name: 'FamilyNewsDetail', params: { postId } })
const byline = (post: { createdByAccountName: string | null; publishedAt: string | null }) =>
    [post.createdByAccountName, post.publishedAt ? formatDateTime(post.publishedAt) : ''].filter(Boolean).join(' · ')
</script>

<template>
    <div class="min-h-screen bg-surface p-4 text-ink md:p-8">
        <div class="mx-auto max-w-6xl space-y-6">
            <PageHeader :title="t('news.title')" :description="t('news.description', { family: t('news.thisFamily') })" :icon="Newspaper">
                <template #actions>
                    <template v-if="canManagePost">
                        <AppButton :icon="Settings2" variant="secondary" @click="router.push({ name: 'FamilyPost' })">{{ t('news.manage') }}</AppButton>
                        <AppButton :icon="Plus" @click="router.push({ name: 'FamilyPostEditor' })">{{ t('news.write') }}</AppButton>
                    </template>
                </template>
            </PageHeader>

            <div class="space-y-3">
                <input v-model="keywordInput" type="search" class="app-control w-full" :placeholder="t('news.search')"
                    :aria-label="t('news.search')" @input="applyKeyword" />
                <div class="flex flex-wrap gap-2">
                    <button v-for="c in [{ categoryId: null, name: t('news.all') }, ...categories]" :key="c.categoryId ?? 0" type="button"
                        class="rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors"
                        :class="categoryId === c.categoryId ? 'border-brand bg-brand text-white' : 'border-line bg-white text-ink-muted hover:bg-surface-muted'"
                        :aria-pressed="categoryId === c.categoryId" @click="setQuery({ category: c.categoryId })">
                        {{ c.name }}
                    </button>
                </div>
            </div>

            <QueryState :loading="isLoading" :error="error ? getApiErrorMessage(error) : null" :empty="!posts.length"
                :empty-title="keyword || categoryId ? t('news.noResult') : t('news.empty')" :empty-description="t('news.emptyHint')">
                <RouterLink v-if="featured" :to="linkTo(featured.familyPostId)"
                    class="app-card mb-6 grid overflow-hidden hover:shadow-md md:grid-cols-2">
                    <img v-if="featured.thumbnailUrl" :src="featured.thumbnailUrl" alt="" class="h-64 w-full object-cover md:h-full" />
                    <span v-else class="flex h-40 items-center justify-center bg-brand-soft text-brand md:h-full"><FileText :size="48" /></span>
                    <span class="flex flex-col gap-3 p-6">
                        <span v-if="featured.categoryName" class="text-xs font-bold uppercase text-brand">{{ featured.categoryName }}</span>
                        <span class="text-2xl font-black leading-tight">{{ featured.title }}</span>
                        <span class="line-clamp-4 text-sm text-ink-muted">{{ featured.excerpt }}</span>
                        <span class="text-xs text-ink-muted">{{ byline(featured) }}</span>
                        <span class="text-sm font-bold text-brand">{{ t('news.readMore') }} →</span>
                    </span>
                </RouterLink>

                <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    <RouterLink v-for="post in others" :key="post.familyPostId" :to="linkTo(post.familyPostId)"
                        class="app-card flex flex-col overflow-hidden hover:shadow-md">
                        <img v-if="post.thumbnailUrl" :src="post.thumbnailUrl" alt="" loading="lazy" class="h-40 w-full object-cover" />
                        <span v-else class="flex h-40 items-center justify-center bg-surface-muted text-ink-muted"><FileText :size="32" /></span>
                        <span class="flex flex-1 flex-col gap-2 p-4">
                            <span v-if="post.categoryName" class="text-xs font-bold uppercase text-brand">{{ post.categoryName }}</span>
                            <span class="line-clamp-2 font-bold leading-snug">{{ post.title }}</span>
                            <span class="line-clamp-3 text-sm text-ink-muted">{{ post.excerpt }}</span>
                            <span class="mt-auto pt-2 text-xs text-ink-muted">{{ byline(post) }}</span>
                        </span>
                    </RouterLink>
                </div>

                <AppPagination v-if="totalPages > 1" :page="page" :total-pages="totalPages" :has-next="page + 1 < totalPages"
                    :has-prev="page > 0" @next="setQuery({ page: page + 2 })" @prev="setQuery({ page })" />
            </QueryState>
        </div>
    </div>
</template>

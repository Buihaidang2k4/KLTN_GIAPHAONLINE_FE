<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Pencil } from 'lucide-vue-next'
import AppButton from '@/shared/ui/AppButton.vue'
import PostBody from '@/shared/ui/PostBody.vue'
import QueryState from '@/shared/ui/QueryState.vue'
import { useFamilyStore } from '@/entities/family/model/useFamilyStore'
import { useFamilyPermissions } from '@/entities/family/model/useFamilyPermissions'
import { useFamilyPostQuery, useFamilyPostsQuery } from '@/entities/article/api/useFamilyPost'
import { FAMILY_POST_STATUS } from '@/shared/constants/type.constants'
import { formatDateTime } from '@/shared/utils/format-date'
import { getApiErrorMessage } from '@/shared/utils/get-api-error-message'
import { t } from '@/shared/i18n'

const route = useRoute()
const router = useRouter()
const familyStore = useFamilyStore()
const familyId = computed(() => familyStore.currentFamilyId)
const { canManagePost } = useFamilyPermissions(familyId)
const postId = computed(() => Number(route.params.postId) || null)

const { data, isLoading, error } = useFamilyPostQuery(familyId, postId)
const post = computed(() => data.value?.data)

const { data: relatedData } = useFamilyPostsQuery(familyId, computed(() => ({
    size: 4,
    categoryId: post.value?.categoryId,
    status: FAMILY_POST_STATUS.PUBLISHED,
    sort: 'publishedAt,desc',
})))
const related = computed(() => (relatedData.value?.data?.items ?? []).filter((p) => p.familyPostId !== postId.value).slice(0, 3))

// Đổi dòng họ thì bài đang đọc không còn thuộc dòng họ đó
watch(familyId, (_, previous) => previous && router.replace({ name: 'FamilyNews' }))
watch(postId, () => window.scrollTo({ top: 0 }))
</script>

<template>
    <div class="min-h-screen bg-surface p-4 text-ink md:p-8">
        <div class="mx-auto max-w-3xl space-y-6">
            <div class="flex justify-between gap-3">
                <AppButton :icon="ArrowLeft" variant="secondary" @click="router.push({ name: 'FamilyNews' })">{{ t('news.back') }}</AppButton>
                <AppButton v-if="canManagePost && post" :icon="Pencil" variant="secondary"
                    @click="router.push({ name: 'FamilyPostEditor', params: { postId: post.familyPostId } })">
                    {{ t('news.edit') }}
                </AppButton>
            </div>

            <QueryState :loading="isLoading" :error="error ? getApiErrorMessage(error) : null" :error-title="t('news.notFound')">
                <article v-if="post" class="app-card overflow-hidden">
                    <img v-if="post.thumbnailUrl" :src="post.thumbnailUrl" alt="" class="max-h-96 w-full object-cover" />
                    <div class="space-y-4 p-6 md:p-10">
                        <p v-if="post.status !== FAMILY_POST_STATUS.PUBLISHED" role="status"
                            class="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                            {{ t('news.notPublished') }}
                        </p>
                        <p v-if="post.categoryName" class="text-xs font-bold uppercase text-brand">{{ post.categoryName }}</p>
                        <h1 class="text-3xl font-black leading-tight">{{ post.title }}</h1>
                        <p class="text-sm text-ink-muted">
                            {{ [post.createdByAccountName, post.publishedAt ? formatDateTime(post.publishedAt) : ''].filter(Boolean).join(' · ') }}
                        </p>
                        <PostBody :html="post.content ?? ''" />
                    </div>
                </article>
            </QueryState>

            <section v-if="post?.categoryId && related.length" class="space-y-3">
                <h2 class="text-lg font-bold">{{ t('news.related') }}</h2>
                <RouterLink v-for="item in related" :key="item.familyPostId"
                    :to="{ name: 'FamilyNewsDetail', params: { postId: item.familyPostId } }"
                    class="app-card flex items-center gap-4 p-3 hover:shadow-md">
                    <img v-if="item.thumbnailUrl" :src="item.thumbnailUrl" alt="" class="size-16 shrink-0 rounded-lg object-cover" />
                    <span class="min-w-0">
                        <span class="block truncate font-bold">{{ item.title }}</span>
                        <span class="block truncate text-sm text-ink-muted">{{ item.excerpt }}</span>
                    </span>
                </RouterLink>
            </section>
        </div>
    </div>
</template>

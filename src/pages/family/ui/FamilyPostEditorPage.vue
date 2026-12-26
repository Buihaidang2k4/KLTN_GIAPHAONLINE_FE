<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import { Archive, CheckCircle2, ChevronLeft, Clock, Eye, FolderX, Hash, Image as ImageIcon, Plus, Save, Settings2, Send, Trash2, Upload, X } from 'lucide-vue-next'
import AppSegmented from '@/shared/ui/AppSegmented.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import QueryState from '@/shared/ui/QueryState.vue'
import AppModal from '@/shared/ui/AppModal.vue'
import PostBody from '@/shared/ui/PostBody.vue'
import { familyPostService } from '@/shared/api/family-post.service'
import WangEditorTemplate from '@/shared/ui/wang-editor/WangEditorTemplate.vue'
import CreateUpdateFamilyPostCategoryForm from '@/features/family-post-category-manage/ui/CreateUpdateFamilyPostCategoryForm.vue'
import { useFamilyStore } from '@/entities/family/model/useFamilyStore'
import { useFamilyPermissions } from '@/entities/family/model/useFamilyPermissions'
import { useFamilyPostQuery, useSaveFamilyPostMutation } from '@/entities/article/api/useFamilyPost'
import { useCreateFamilyPostCategoryMutation, useFamilyPostCategoriesByFamilyQuery } from '@/entities/article/api/useFamilyPostCategory'
import { formatDateTime } from '@/shared/utils/format-date'
import { getApiErrorMessage } from '@/shared/utils/get-api-error-message'
import { notify } from '@/shared/utils/notify'
import type { PostCategoryReq } from '@/shared/types/family/post-category.types'
import type { FamilyPostStatus } from '@/shared/types/family/post.types'
import { t } from '@/shared/i18n'
import { FAMILY_POST_STATUS } from '@/shared/constants/type.constants'

const MAX_THUMBNAIL_BYTES = 5 * 1024 * 1024
const EMPTY_CONTENT = '<p><br></p>'

const router = useRouter()
const route = useRoute()
const familyStore = useFamilyStore()
const familyId = computed(() => familyStore.currentFamilyId)
const { canManagePost, isLoading: isPermissionLoading } = useFamilyPermissions(familyId)

/** Có ID trên đường dẫn là sửa bài, không có là soạn bài mới. */
const postId = computed(() => (route.params.postId ? Number(route.params.postId) : null))
const isEditMode = computed(() => postId.value !== null)

const form = reactive({
    title: '',
    content: EMPTY_CONTENT,
    categoryId: null as number | null,
    status: FAMILY_POST_STATUS.PUBLISHED as FamilyPostStatus
})

// Ảnh đại diện: ảnh đang lưu trên server, hoặc ảnh vừa chọn chưa tải lên
const thumbnailFile = ref<File | null>(null)
const savedThumbnailUrl = ref<string | null>(null)
const previewUrl = ref<string | null>(null)
const removeThumbnail = ref(false)
const fileInput = ref<HTMLInputElement>()
const thumbnailUrl = computed(() => previewUrl.value ?? (removeThumbnail.value ? null : savedThumbnailUrl.value))

const setPreview = (file: File | null) => {
    if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
    thumbnailFile.value = file
    previewUrl.value = file ? URL.createObjectURL(file) : null
}
onBeforeUnmount(() => setPreview(null))

const { data: postData, isFetching: isPostFetching, error: postError } = useFamilyPostQuery(familyId, postId)

/** ID của bài đã đổ vào form; tải lại ngầm sau đó không được ghi đè phần người dùng đang sửa. */
const loadedPostId = ref<number | null>(null)

const resetForm = () => {
    Object.assign(form, { title: '', content: EMPTY_CONTENT, categoryId: null, status: FAMILY_POST_STATUS.PUBLISHED })
    setPreview(null)
    savedThumbnailUrl.value = null
    removeThumbnail.value = false
    loadedPostId.value = null
}

watch([postId, postData, isPostFetching], ([id], [previousId]) => {
    // Trang được dùng lại khi chuyển giữa sửa bài và soạn mới
    if (previousId !== undefined && id !== previousId) resetForm()

    const post = postData.value?.data
    if (isPostFetching.value || !post || post.familyPostId !== id || loadedPostId.value === id) return
    form.title = post.title
    form.content = post.content || EMPTY_CONTENT
    form.categoryId = post.categoryId
    form.status = post.status
    savedThumbnailUrl.value = post.thumbnailUrl
    loadedPostId.value = post.familyPostId
}, { immediate: true })

const isReady = computed(() => !isEditMode.value || loadedPostId.value === postId.value)

// ---------- cảnh báo khi rời trang mà chưa lưu ----------
const snapshot = () => JSON.stringify([form.title, form.content, form.categoryId, form.status, removeThumbnail.value, thumbnailFile.value?.name])
const baseline = ref<string | null>(null)
let baselineTimer: ReturnType<typeof setTimeout> | undefined
// Trình soạn thảo chuẩn hoá lại HTML sau khi nạp nên chờ một nhịp mới chụp mốc
watch(isReady, (ready) => {
    clearTimeout(baselineTimer)
    baseline.value = null
    if (ready) baselineTimer = setTimeout(() => (baseline.value = snapshot()), 400)
}, { immediate: true })
const isDirty = computed(() => baseline.value !== null && baseline.value !== snapshot())

const warnUnload = (event: BeforeUnloadEvent) => {
    if (isDirty.value) event.preventDefault()
}
onMounted(() => window.addEventListener('beforeunload', warnUnload))
onBeforeUnmount(() => window.removeEventListener('beforeunload', warnUnload))
onBeforeRouteLeave(() => !isDirty.value || window.confirm(t('news.confirmLeave')))

const uploadMedia = async (file: File) => {
    notify.info(t('notify.info'), t('news.uploading', { name: file.name }))
    return familyPostService.uploadMedia(familyId.value!, file)
}
const showPreview = ref(false)

// Đổi gia phả: danh mục và bài đang sửa thuộc gia phả cũ
watch(familyId, () => {
    form.categoryId = null
    if (isEditMode.value) router.replace({ name: 'FamilyPost' })
})

const { data: categoriesData } = useFamilyPostCategoriesByFamilyQuery(familyId, null, { page: 0, size: 100 })
const categories = computed(() => categoriesData.value?.data?.items ?? [])

const showCategoryForm = ref(false)
const { mutate: createCategory, isPending: isCreatingCategory } = useCreateFamilyPostCategoryMutation()

const handleCreateCategory = (data: PostCategoryReq) => {
    if (!familyId.value) return
    createCategory({ familyId: familyId.value, data }, {
        onSuccess: response => {
            form.categoryId = response.data?.categoryId ?? null
            showCategoryForm.value = false
        }
    })
}

const handleSelectThumbnail = (event: Event) => {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
        notify.warning(t('familyPostEditor.invalidImage'), t('familyPostEditor.onlyJpgPngAndJpeg'))
        return
    }
    if (file.size > MAX_THUMBNAIL_BYTES) {
        notify.warning(t('familyPostEditor.imageTooLarge'), t('familyPostEditor.imageSizeMustNotExceed'))
        return
    }
    setPreview(file)
    removeThumbnail.value = false
}

const handleRemoveThumbnail = () => {
    setPreview(null)
    removeThumbnail.value = true
}

const { mutate: savePost, isPending: isSaving } = useSaveFamilyPostMutation()

const canSave = computed(() => !!familyId.value && canManagePost.value && isReady.value)
const hasContent = computed(() => /<(img|video|table)/.test(form.content) || !!form.content.replace(/<[^>]*>|&nbsp;/g, '').trim())

const saveLabel = computed(() => {
    if (form.status === FAMILY_POST_STATUS.DRAFT) return t('familyPostEditor.saveDraft')
    return isEditMode.value ? t('common.saveChanges') : t('familyPostEditor.publishContent')
})

const handleBack = () => {
    router.push({ name: 'FamilyPost' })
}

const handleSave = (status: FamilyPostStatus = form.status) => {
    if (!canSave.value || !familyId.value || isSaving.value) return
    if (!form.title.trim()) {
        notify.warning(t('notify.info'), t('news.needTitle'))
        return
    }
    if (status === FAMILY_POST_STATUS.PUBLISHED && !hasContent.value) {
        notify.warning(t('notify.info'), t('news.needContent'))
        return
    }
    savePost({
        familyId: familyId.value,
        postId: postId.value ?? undefined,
        data: {
            title: form.title.trim(),
            content: form.content,
            categoryId: form.categoryId,
            status,
            removeThumbnail: removeThumbnail.value
        },
        thumbnail: thumbnailFile.value
    }, {
        onSuccess: (response) => {
            baseline.value = null
            const id = response.data?.familyPostId
            if (status === FAMILY_POST_STATUS.PUBLISHED && id) router.push({ name: 'FamilyNewsDetail', params: { postId: id } })
            else handleBack()
        }
    })
}

const STATUS_OPTIONS = [
    { value: FAMILY_POST_STATUS.DRAFT as FamilyPostStatus, label: t('common.draft'), icon: Clock },
    { value: FAMILY_POST_STATUS.PUBLISHED as FamilyPostStatus, label: t('familyPostEditor.public'), icon: CheckCircle2 },
    { value: FAMILY_POST_STATUS.ARCHIVED as FamilyPostStatus, label: t('common.storage'), icon: Archive },
]
</script>

<template>
    <div class="min-h-screen bg-surface text-ink pb-20">

        <!-- THANH THAO TÁC -->
        <div class="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-line px-3 py-2 sm:px-4 sm:py-4 md:px-6">
            <div class="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                <div class="flex items-center gap-4 min-w-0">
                    <AppIconButton :icon="ChevronLeft" :label="t('common.back')" @click="handleBack" />
                    <div class="h-8 w-px bg-line hidden md:block"></div>
                    <div class="hidden sm:block min-w-0">
                        <h1 class="text-sm font-bold leading-none">
                            {{ isEditMode ? t('updateArticle.editArticle') : t('familyPostEditor.writeNewContent') }}
                        </h1>
                        <p v-if="isEditMode && isReady && postData?.data" class="text-[11px] text-ink-muted font-medium mt-1">
                            {{ t('familyPostEditor.lastUpdatedValue', { value: formatDateTime(postData.data.updatedAt) }) }}
                        </p>
                    </div>
                </div>

                <div class="flex flex-wrap items-center gap-2 sm:gap-3">
                    <AppButton :icon="X" variant="secondary" @click="handleBack">
                        {{ t('common.cancel2') }}
                    </AppButton>
                    <AppButton :icon="Eye" variant="secondary" @click="showPreview = true">
                        {{ t('news.preview') }}
                    </AppButton>
                    <AppButton v-if="canManagePost && form.status === FAMILY_POST_STATUS.PUBLISHED && !isEditMode" :icon="Save"
                        variant="secondary" :disabled="!canSave || isSaving" @click="handleSave(FAMILY_POST_STATUS.DRAFT)">
                        {{ t('familyPostEditor.saveDraft') }}
                    </AppButton>
                    <AppButton v-if="canManagePost" :icon="form.status === FAMILY_POST_STATUS.DRAFT ? Save : Send"
                        :loading="isSaving" :disabled="!canSave" @click="handleSave()">
                        {{ saveLabel }}
                    </AppButton>
                </div>
            </div>
        </div>

        <main class="max-w-[1440px] mx-auto p-4 md:p-8">
            <p v-if="!isPermissionLoading && !canManagePost" role="alert" class="app-card p-6 text-sm text-ink-muted">
                {{ t('familyPostEditor.youDoNotHavePermission') }}
            </p>

            <QueryState v-else :loading="!isReady && !postError"
                :error="postError && !isReady ? getApiErrorMessage(postError) : null"
                :error-title="t('familyPostEditor.couldNotOpenThePost')">
                <div :key="postId ?? 'new'" class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                    <!-- NỘI DUNG -->
                    <div class="lg:col-span-8 space-y-6 min-w-0">
                        <div class="app-card overflow-hidden flex flex-col">
                            <div class="px-4 py-5 md:py-8 md:px-8 border-b border-line">
                                <input v-model="form.title" type="text" maxlength="255" :aria-label="t('familyPosts.postTitle')"
                                    :placeholder="t('familyPostEditor.postTitle')"
                                    class="w-full text-2xl md:text-4xl font-black placeholder:text-ink-muted/30 outline-none border-none p-0 focus:ring-0 leading-tight tracking-tight" />
                            </div>
                            <WangEditorTemplate :key="familyId ?? 0" v-model="form.content" :upload="uploadMedia" />
                        </div>

                        <p class="flex items-center gap-3 px-6 py-4 bg-surface-muted rounded-2xl border border-line text-ink-muted text-xs font-medium">
                            <CheckCircle2 :size="16" class="text-success shrink-0" />
                            {{ t('news.mediaHint') }}
                        </p>
                    </div>

                    <!-- CẤU HÌNH -->
                    <aside class="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
                        <div class="app-card p-6 space-y-8">
                            <h2 class="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                                <Settings2 :size="18" class="text-brand" />
                                {{ t('familyPostEditor.postSettings') }}
                            </h2>

                            <div class="space-y-4">
                                <div class="flex items-center justify-between gap-2">
                                    <span class="app-label">{{ t('familyPostEditor.category') }}</span>
                                    <AppButton :icon="Plus" variant="ghost" size="sm" @click="showCategoryForm = true">
                                        {{ t('familyPostEditor.createNew2') }}
                                    </AppButton>
                                </div>
                                <div role="radiogroup" :aria-label="t('familyPostEditor.category')" class="grid grid-cols-1 gap-2 max-h-72 overflow-y-auto">
                                    <button v-for="category in [{ categoryId: null, name: t('familyPostEditor.uncategorised') }, ...categories]"
                                        :key="category.categoryId ?? 'none'"
                                        type="button" role="radio" :aria-checked="form.categoryId === category.categoryId"
                                        @click="form.categoryId = category.categoryId"
                                        class="flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer"
                                        :class="form.categoryId === category.categoryId
                                            ? 'bg-brand border-brand text-white'
                                            : 'bg-white border-line text-ink-muted hover:bg-surface-muted'">
                                        <component :is="category.categoryId === null ? FolderX : Hash" :size="16" class="shrink-0" />
                                        <span class="truncate text-xs font-bold">{{ category.name }}</span>
                                    </button>
                                </div>
                            </div>

                            <div class="space-y-4 pt-4 border-t border-line">
                                <span class="app-label block">{{ t('addOrUpdateEvent.visibilityStatus') }}</span>
                                <AppSegmented v-model="form.status" :label="t('addOrUpdateEvent.visibilityStatus')" :options="STATUS_OPTIONS" />
                            </div>
                        </div>

                        <!-- ẢNH ĐẠI DIỆN -->
                        <div class="app-card p-6 space-y-4">
                            <h2 class="flex items-center gap-2 text-sm font-bold">
                                <ImageIcon :size="18" class="text-brand" />
                                {{ t('familyAccounts.avatar') }}
                            </h2>
                            <img v-if="thumbnailUrl" :src="thumbnailUrl" :alt="t('familyPostEditor.postCoverImage')"
                                class="max-h-56 w-full rounded-xl border border-line object-cover" />
                            <p v-else class="text-xs text-ink-muted leading-relaxed">
                                {{ t('familyPostEditor.aJpgOrPngImage') }}
                            </p>
                            <input ref="fileInput" type="file" accept="image/png,image/jpeg" class="hidden"
                                @change="handleSelectThumbnail" />
                            <div class="flex gap-2">
                                <AppButton :icon="Upload" variant="secondary" size="sm" class="flex-1" @click="fileInput?.click()">
                                    {{ thumbnailUrl ? t('familyPostEditor.changeImage') : t('familyPostEditor.uploadImage') }}
                                </AppButton>
                                <AppButton v-if="thumbnailUrl" :icon="Trash2" variant="danger-soft" size="sm"
                                    @click="handleRemoveThumbnail">
                                    {{ t('createOrUpdateAchievement.removePhoto') }}
                                </AppButton>
                            </div>
                        </div>
                    </aside>
                </div>
            </QueryState>
        </main>

        <AppModal :open="showPreview" size="xl" :icon="Eye" :title="form.title || t('familyPostEditor.postTitle')"
            @close="showPreview = false">
            <img v-if="thumbnailUrl" :src="thumbnailUrl" alt="" class="mb-4 max-h-80 w-full rounded-xl object-cover" />
            <PostBody :html="form.content" />
        </AppModal>

        <CreateUpdateFamilyPostCategoryForm :is-open="showCategoryForm" mode="create" :is-loading="isCreatingCategory"
            @close="showCategoryForm = false" @submit="handleCreateCategory" />
    </div>
</template>

<style scoped>
:deep(.w-e-text-container) {
    border: none !important;
}

:deep(.w-e-toolbar) {
    flex-wrap: wrap;
}

input:focus::placeholder {
    opacity: 0.5;
}
</style>

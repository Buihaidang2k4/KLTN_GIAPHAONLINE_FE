<script setup lang="ts">
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppSegmented from '@/shared/ui/AppSegmented.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { ref, computed, watch } from 'vue'
import { Image as ImageIcon, Video, FileText, ChevronLeft, Folder, Calendar, Layers, Plus, Download, Eye, PlayCircle, HardDrive, Search, Trash2, Link, Pencil, Upload, Images } from 'lucide-vue-next'
import { refDebounced } from '@vueuse/core'
import { formatByte } from '@/shared/utils/format-byte'
import { formatDate } from '@/shared/utils/format-date'
import { notify } from '@/shared/utils/notify'
import { useFamilyStore } from '@/entities/family/model/useFamilyStore'
import { usePagination } from '@/shared/composables/common/usePagination'
import { useFamilyPermissions } from '@/entities/family/model/useFamilyPermissions'
import { useConfirmDialog } from '@/shared/composables/useConfirmDialog'
import ConfirmForm from '@/shared/ui/ConfirmForm.vue'
import {
  useFamilyAlbumsQuery, useAlbumMediaQuery,
  useCreateAlbumMutation, useUpdateAlbumMutation, useDeleteAlbumMutation,
  useDeleteAlbumMediaMutation, useUploadAlbumLinkMutation
} from '@/entities/album/api/useAlbum'
import type { AlbumMediaRes, AlbumReq, AlbumRes } from '@/shared/types/family/album.types'
import AppPagination from '@/shared/ui/AppPagination.vue'
import CreateOrUpdateAlbumForm from '@/features/album-upload/ui/CreateOrUpdateAlbumForm.vue'
import PreviewImageModal from '@/features/album-upload/ui/PreviewImageModal.vue'
import PreviewVideoModal from '@/features/album-upload/ui/PreviewVideoModal.vue'
import PreviewDocsModal from '@/features/album-upload/ui/PreviewDocsModal.vue'
import UploadMediaForm from '@/features/album-upload/ui/UploadMediaForm.vue'
import UploadLinkAlbum from '@/features/album-upload/ui/UploadLinkAlbum.vue'
import { t } from '@/shared/i18n'
import { MEDIA_TYPE, type MediaType } from '@/shared/constants/type.constants'

// ==================== Store & Permission ====================
const familyStore = useFamilyStore()
const familyId = computed(() => familyStore.currentFamilyId)
const { canManageAlbum, withPermission } = useFamilyPermissions(familyId)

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

// ==================== Pagination & Search ====================
const keyword = ref('')
const debounceKeyword = refDebounced(keyword, 400)
const { pagination, currentPage, hasNextPage, hasPrevPage, nextPage, prevPage, setTotalPages } = usePagination(9, 0)
const params = computed(() => ({ page: pagination.page, size: pagination.size }))

// ==================== Album List ====================
const { data: albumData, isLoading: isLoadingAlbums } = useFamilyAlbumsQuery(familyId, params, debounceKeyword)
const safeAlbums = computed(() => albumData.value?.data?.items || [])
watch(() => albumData.value?.data?.totalPages, (total) => setTotalPages(total || 0), { immediate: true })

const { mutate: createAlbumMutation, isPending: isCreatingAlbum } = useCreateAlbumMutation()
const { mutate: updateAlbumMutation, isPending: isUpdatingAlbum } = useUpdateAlbumMutation()
const { mutate: deleteAlbumMutation } = useDeleteAlbumMutation()

const mode = ref<'create' | 'update'>('create')
const isShowAlbumForm = ref(false)
const edittingAlbum = ref<AlbumRes | null>(null)

const openFormCreateAlbum = withPermission(canManageAlbum, () => {
  mode.value = 'create'
  isShowAlbumForm.value = true
})

const openFormUpdateAlbum = withPermission(canManageAlbum, (album: AlbumRes) => {
  mode.value = 'update'
  edittingAlbum.value = album
  isShowAlbumForm.value = true
})

const closeFormAlbum = () => {
  isShowAlbumForm.value = false
  edittingAlbum.value = null
}

const handleCreateAlbum = (payload: AlbumReq) => {
  if (!familyId.value) return notify.error(t('notify.info'), t('familyAlbums.currentFamilyTreeNotFound'))
  createAlbumMutation(
    { familyId: familyId.value, data: payload },
    {
      onSuccess: () => { notify.success(t('notify.info'), t('familyAlbums.albumCreated')); closeFormAlbum() },
      onError: () => notify.error(t('notify.info'), t('familyAlbums.failedToCreateAlbum'))
    }
  )
}

const handelUpdateAlbum = (payload: AlbumReq) => {
  updateAlbumMutation(
    { albumId: edittingAlbum.value?.albumId, data: payload },
    {
      onSuccess: () => { notify.success(t('notify.info'), t('familyAlbums.albumUpdated')); closeFormAlbum() },
      onError: () => notify.error(t('notify.info'), t('familyAlbums.couldNotUpdateAlbum'))
    }
  )
}

const handleDeleteAlbum = withPermission(canManageAlbum, async (id: number) => {
  if (!id) return
  const ok = await askConfirm({
    title: t('common.confirmDeletion'),
    description: t('familyAlbums.doYouWantToDelete'),
    confirmText: t('common.delete'),
    variant: 'danger',
  })
  if (!ok) return
  deleteAlbumMutation(id, {
    onSuccess: () => notify.success(t('notify.info'), t('familyAlbums.albumDeleted')),
    onError: () => notify.error(t('notify.info'), t('familyAlbums.couldNotDeleteAlbum'))
  })
})

// ==================== Album Detail & Media ====================
const selectedAlbum = ref<AlbumRes | null>(null)
const activeTab = ref<MediaType>(MEDIA_TYPE.IMAGE)
const selectedAlbumId = computed(() => selectedAlbum.value?.albumId ?? null)
const mediaType = computed(() => activeTab.value)
const currentAlbumSize = computed(() => formatByte(selectedAlbum.value?.totalSize ?? 0))

const { data: mediaData } = useAlbumMediaQuery(selectedAlbumId, mediaType, { page: 0, size: 100 })
const safeMedia = computed(() => mediaData.value?.data?.items ?? [])

const { mutate: deleteMediaMutation } = useDeleteAlbumMediaMutation()
const uploadLinkAblumMutation = useUploadAlbumLinkMutation()

const moveOnToDetailMedia = (album: AlbumRes) => {
  selectedAlbum.value = album
  activeTab.value = MEDIA_TYPE.IMAGE
}

// ==================== Preview ====================
const previewMedia = ref<AlbumMediaRes | null>(null)
const openPreviewImageModal = (media: AlbumMediaRes) => { previewMedia.value = media }
const openPreviewVideoModal = (media: AlbumMediaRes) => { previewMedia.value = media }
const openPreviewDocsModal = (media: AlbumMediaRes) => { previewMedia.value = media }
const closePreviewImageModal = () => { previewMedia.value = null }
const closePreviewVideoModal = () => { previewMedia.value = null }
const closePreviewDocsModal = () => { previewMedia.value = null }

// ==================== Media Actions ====================
const handleDeleteMedia = withPermission(canManageAlbum, async (mediaId: number) => {
  if (!mediaId) return
  const ok = await askConfirm({
    title: t('common.confirmDeletion'),
    description: t('familyAlbums.doYouWantToDelete2'),
    confirmText: t('common.delete'),
    variant: 'danger',
  })
  if (!ok) return
  deleteMediaMutation({ mediaId }, {
    onSuccess: () => notify.success(t('notify.info'), t('familyAlbums.mediaDeleted')),
    onError: () => notify.error(t('notify.info'), t('familyAlbums.couldNotDeleteMedia'))
  })
})

const handleDownloadMedia = async (media: AlbumMediaRes) => {
  if (!media?.mediaUrl) return notify.error(t('notify.info'), t('familyAlbums.noDocumentFoundToDownload'))
  const blob = await fetch(media.mediaUrl).then(r => r.blob())
  const url = window.URL.createObjectURL(blob)
  const link = Object.assign(document.createElement('a'), { href: url, download: media.title || `media_${media.albumMediaId}` })
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}

// ==================== Upload ====================
const isShowUploadModal = ref(false)
const isShowUploadLinkModal = ref(false)

const openUploadModal = withPermission(canManageAlbum, () => { isShowUploadModal.value = true })
const closeUploadModal = () => { isShowUploadModal.value = false }
const handleUploadSuccess = () => closeUploadModal()

const openUploadLinkModal = withPermission(canManageAlbum, () => { isShowUploadLinkModal.value = true })

const handleUploadLink = async (formData: any) => {
  if (!selectedAlbumId.value) return
  await uploadLinkAblumMutation.mutateAsync(
    { albumId: formData.albumId, url: formData.url, title: formData.title },
    {
      onSuccess: () => { notify.success(t('notify.info'), t('familyAlbums.linkAdded')); isShowUploadLinkModal.value = false },
      onError: () => { notify.error(t('notify.info'), t('familyAlbums.failedToAddLink')); isShowUploadLinkModal.value = false }
    }
  )
}

const MEDIA_TABS = [
  { value: MEDIA_TYPE.IMAGE, label: t('familyAlbums.photos'), icon: ImageIcon },
  { value: MEDIA_TYPE.VIDEO, label: 'Video', icon: Video },
  { value: MEDIA_TYPE.DOCUMENT, label: t('previewDocs.document'), icon: FileText },
  { value: MEDIA_TYPE.LINK, label: t('familyAlbums.links'), icon: Link },
]
</script>

<template>
  <div class="min-h-screen bg-surface p-4 text-slate-900 md:p-8">
    <CreateOrUpdateAlbumForm :mode="mode" :album="edittingAlbum" :show="isShowAlbumForm" :family-id="familyId"
      :is-loading="isCreatingAlbum || isUpdatingAlbum" @close="closeFormAlbum" @create="handleCreateAlbum"
      @update="handelUpdateAlbum" />
    <PreviewImageModal :show="!!previewMedia && mediaType === MEDIA_TYPE.IMAGE" :media="previewMedia"
      @close="closePreviewImageModal" />
    <PreviewVideoModal :show="!!previewMedia && mediaType === MEDIA_TYPE.VIDEO" :media="previewMedia"
      @close="closePreviewVideoModal" />
    <PreviewDocsModal :show="!!previewMedia && mediaType === MEDIA_TYPE.DOCUMENT" :media="previewMedia"
      @close="closePreviewDocsModal" />
    <UploadMediaForm :show="isShowUploadModal" :album-id="selectedAlbumId" @close="closeUploadModal"
      @success="handleUploadSuccess" />
    <UploadLinkAlbum v-if="selectedAlbumId" :show="isShowUploadLinkModal" :album-id="selectedAlbumId" @close="isShowUploadLinkModal = false"
      @submit="handleUploadLink" />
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

    <div class="mx-auto max-w-7xl">
      <div v-if="!selectedAlbum" class="animate-in fade-in flex min-h-[calc(100vh-8rem)] flex-col duration-500">
        <header
          class="mb-8 rounded-[2rem] border border-white/70 bg-white/85 p-6 shadow-[0_20px_60px_-42px_rgba(15,23,42,0.35)] backdrop-blur">
          <PageHeader
              :title="t('familyAlbums.memoryVault')"
              :description="t('familyAlbums.arrangeFamilyPhotosVideosAnd')"
              :icon="Images"
          >
              <template #actions>
                  <div class="grid grid-cols-2 gap-3 md:min-w-[18rem]">
                    <div class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                      <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">{{ t('familyAlbums.totalAlbums') }}</p>
                      <p class="mt-1 text-2xl font-black text-slate-900">
                        {{ albumData?.data?.totalElements ?? safeAlbums.length }}
                      </p>
                    </div>
                    <div class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                      <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">{{ t('familyAlbums.showing') }}</p>
                      <p class="mt-1 text-2xl font-black text-slate-900">{{ safeAlbums.length }}</p>
                    </div>
                  </div>
              </template>
          </PageHeader>

          <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label class="relative w-full sm:max-w-md">
              <Search :size="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input v-model="keyword" type="text" :placeholder="t('familyAlbums.searchAlbums')"
                class="app-control w-full pl-11" />
            </label>

            <AppButton :icon="Plus" @click="openFormCreateAlbum">
                {{ t('familyAlbums.createNewAlbum') }}
            </AppButton>
          </div>
        </header>

        <div v-if="isLoadingAlbums" class="flex flex-col items-center justify-center py-20">
          <span class="h-8 w-8 animate-spin rounded-full border-3 border-brand border-t-transparent"></span>
          <p class="mt-3 text-sm text-slate-500">{{ t('familyAlbums.loadingAlbums') }}</p>
        </div>

        <div v-else-if="safeAlbums.length === 0" class="flex flex-col items-center justify-center py-20">
          <div class="mb-4 rounded-full bg-slate-100 p-4">
            <Folder :size="32" class="text-slate-400" />
          </div>
          <h3 class="text-base font-semibold text-slate-800">{{ t('family.albums.empty') }}</h3>
          <p class="mt-1 text-sm text-slate-500">{{ t('familyAlbums.createYourFirstAlbumTo') }}</p>
        </div>

        <div v-else class="grid flex-1 content-start grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          <article v-for="album in safeAlbums" :key="album.albumId"
            class="group overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-[0_18px_45px_-38px_rgba(15,23,42,0.45)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_25px_65px_-36px_rgba(15,23,42,0.35)]">
            <div @click="moveOnToDetailMedia(album)" class="relative h-56 cursor-pointer overflow-hidden">
              <img :src="album.coverUrl"
                class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div
                class="absolute inset-0 bg-linear-to-t from-slate-950/90 via-slate-950/10 to-transparent opacity-75 transition-opacity group-hover:opacity-90">
              </div>

              <div class="absolute left-4 top-4 flex flex-wrap gap-2">
                <div
                  class="rounded-full border border-black/50 bg-black/60 px-3 py-1.5 text-[10px] font-black text-white backdrop-blur-md">
                  {{ t('familyAlbums.mediacountItems', { mediaCount: album.mediaCount }) }}
                </div>
                <div
                  class="flex items-center gap-1.5 rounded-full border border-black/50 bg-black/60 px-3 py-1.5 text-[10px] font-black text-white backdrop-blur-md">
                  <HardDrive :size="12" /> {{ formatByte(album.totalSize) }}
                </div>
              </div>

              <div class="absolute bottom-6 left-6 right-6">
                <div
                  class="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-white/70">
                  <Layers :size="14" /> {{ t('familyAlbums.collection') }}
                </div>
                <h3 class="line-clamp-2 text-xl font-black leading-tight text-white">{{ album.title }}</h3>
              </div>
            </div>

            <div class="p-5">
              <p class="mb-5 line-clamp-2 min-h-10 text-sm leading-6 text-slate-500">{{ album.description }}</p>

              <div class="grid grid-cols-[1fr_auto] items-center gap-3 border-t border-slate-100 pt-4">
                <span class="flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
                  <Calendar :size="14" /> {{ formatDate(album.createdAt) }}
                </span>

                <div class="flex items-center gap-2">
                  <AppIconButton :icon="Pencil" :label="t('familyAlbums.editAlbum')" variant="brand" size="sm" @click.stop="openFormUpdateAlbum(album)" />
                  <AppIconButton :icon="Eye" :label="t('familyAlbums.viewAlbum')" variant="brand" size="sm" @click.stop="moveOnToDetailMedia(album)" />
                  <AppIconButton
                      :icon="Trash2"
                      :label="t('familyAlbums.deleteAlbum')"
                      variant="danger"
                      size="sm"
                      @click.stop="handleDeleteAlbum(album.albumId)" />
                </div>
              </div>
            </div>
          </article>
        </div>

        <div class="mt-auto pt-8">
          <AppPagination :page="currentPage" :total-pages="pagination.totalPages" :has-next="hasNextPage"
            :has-prev="hasPrevPage" @next="nextPage" @prev="prevPage" />
        </div>
      </div>

      <div v-else class="animate-in slide-in-from-right-10 space-y-6 duration-500">
        <section
          class="rounded-[2rem] border border-white/70 bg-white/85 p-5 shadow-[0_20px_60px_-42px_rgba(15,23,42,0.35)] backdrop-blur">
          <div class="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div class="flex items-center gap-4">
              <AppIconButton :icon="ChevronLeft" :label="t('familyAlbums.backToAlbums')" @click="selectedAlbum = null" />

              <div>
                <div class="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.22em] text-brand">
                  Album Detail
                </div>
                <h2 class="mt-1 text-3xl font-black text-slate-900">{{ selectedAlbum.title }}</h2>
                <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  {{ selectedAlbum.description }}
                </p>
              </div>
            </div>

            <div class="flex flex-col sm:flex-row items-center gap-4">
              <!-- Stats -->
              <div class="flex items-center gap-3">
                <div class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
                  <p class="text-[9px] font-bold uppercase tracking-[0.15em] text-slate-400">{{ t('familyAlbums.size') }}</p>
                  <p class="mt-0.5 text-sm font-black text-slate-900">{{ currentAlbumSize }}</p>
                </div>
                <div class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
                  <p class="text-[9px] font-bold uppercase tracking-[0.15em] text-slate-400">{{ t('common.createdOn') }}</p>
                  <p class="mt-0.5 text-sm font-black text-slate-900">{{ formatDate(selectedAlbum.createdAt) }}</p>
                </div>
              </div>

              <!-- Actions -->
              <div class="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <AppButton :icon="Upload" class="flex-1" @click="openUploadModal">
                    {{ t('familyAlbums.addMedia') }}
                </AppButton>

                <AppButton :icon="Link" variant="secondary" class="flex-1" @click="openUploadLinkModal">
                    {{ t('familyAlbums.addLink') }}
                </AppButton>
              </div>
            </div>
          </div>
        </section>

        <section
          class="rounded-[2rem] border border-white/70 bg-white/85 p-5 shadow-[0_18px_40px_-34px_rgba(15,23,42,0.3)] backdrop-blur">
          <div class="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400">{{ t('familyAlbums.contentCategories') }}</p>
              <h3 class="mt-2 text-lg font-black text-slate-900">{{ t('familyAlbums.shownByMediaType') }}</h3>
            </div>

            <AppSegmented
                v-model="activeTab"
                :label="t('familyAlbums.mediaType')"
                :options="MEDIA_TABS"
            />
          </div>
        </section>

        <section
          class="rounded-[2rem] border border-white/70 bg-white/85 p-5 shadow-[0_18px_40px_-34px_rgba(15,23,42,0.3)] backdrop-blur">
          <div class="mb-5 flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400">{{ t('familyAlbums.contentShown') }}</p>
              <h3 class="mt-1 text-lg font-black text-slate-900">
                {{ activeTab === MEDIA_TYPE.IMAGE ? t('familyAlbums.photoSet') : activeTab === MEDIA_TYPE.VIDEO ? 'Kho video' : activeTab === MEDIA_TYPE.DOCUMENT ? t('familyAlbums.attachedDocument') : t('familyAlbums.externalLink') }}
              </h3>
            </div>
            <div class="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-600">
              {{ t('familyAlbums.countItems', { count: safeMedia.length }) }}
            </div>
          </div>

          <div v-if="safeMedia.length === 0"
            class="flex flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-slate-300 bg-slate-50/80 py-20 text-slate-400">
            <div class="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-sm">
              <Layers :size="32" class="opacity-20" />
            </div>
            <p class="font-bold">{{ t('familyAlbums.noItemsInThisCategory') }}</p>
            <AppButton v-if="canManageAlbum" :icon="Upload" variant="secondary" class="mt-3"
              @click="activeTab === MEDIA_TYPE.LINK ? openUploadLinkModal() : openUploadModal()">
                {{ t('familyAlbums.uploadNow') }}
            </AppButton>
          </div>

          <div v-else class="animate-in fade-in zoom-in-95 duration-300">
            <template v-if="activeTab === MEDIA_TYPE.IMAGE">
              <div class="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
                <div v-for="media in safeMedia" :key="media.albumMediaId"
                  class="group overflow-hidden rounded-[1.35rem] border border-slate-200 bg-white p-2 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <div class="relative aspect-square cursor-zoom-in overflow-hidden rounded-[1rem] bg-slate-100"
                    @click="openPreviewImageModal(media)">
                    <img :src="media.mediaUrl"
                      class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div class="absolute inset-x-0 bottom-0 bg-linear-to-t from-slate-950/70 to-transparent p-2">
                      <p class="line-clamp-1 text-xs font-bold text-white">{{ media.title }}</p>
                    </div>
                  </div>
                  <div class="mt-2 flex items-center justify-between gap-2 px-1 pb-1">
                    <p class="line-clamp-1 text-xs font-bold text-slate-700">{{ formatByte(media.fileSizeBytes) }}</p>
                    <div class="flex items-center gap-2">

                      <AppIconButton :icon="Download" :label="t('common.download')" size="sm" @click.stop="handleDownloadMedia(media)" />
                      <AppIconButton
                          :icon="Trash2"
                          :label="t('familyAlbums.deleteFile')"
                          variant="danger"
                          size="sm"
                          @click.stop="handleDeleteMedia(media.albumMediaId)" />
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <template v-if="activeTab === MEDIA_TYPE.VIDEO">
              <div class="grid gap-4 lg:grid-cols-2">
                <div v-for="media in safeMedia" :key="media.albumMediaId"
                  class="group grid gap-4 rounded-[1.5rem] border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:grid-cols-[220px_1fr]">
                  <div class="relative aspect-video cursor-pointer overflow-hidden rounded-[1rem] bg-slate-100"
                    @click="openPreviewVideoModal(media)">
                    <img :src="media.thumbnailUrl || media.mediaUrl" class="h-full w-full object-cover" />
                    <div class="absolute inset-0 flex items-center justify-center bg-slate-950/20">
                      <div
                        class="flex h-12 w-12 items-center justify-center rounded-full border border-white/50 bg-white/25 text-white backdrop-blur transition-transform group-hover:scale-110">
                        <PlayCircle :size="26" />
                      </div>
                    </div>
                  </div>
                  <div class="flex min-w-0 flex-col justify-between">
                    <div>
                      <h4 class="line-clamp-2 text-sm font-black leading-6 text-slate-900">{{ media.title }}</h4>
                      <p class="mt-2 line-clamp-2 text-sm text-slate-500">
                        {{ media.description || t('familyAlbums.videoStoredInTheFamily') }}
                      </p>
                    </div>
                    <div class="mt-4 flex items-center justify-between">
                      <div class="flex flex-wrap gap-2">
                        <span
                          class="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-500">
                          {{ formatByte(media.fileSizeBytes) }}
                        </span>
                        <span
                          class="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-500">
                          {{ media.mimeType }}
                        </span>
                      </div>
                      <div class="flex items-center gap-2">

                        <AppIconButton :icon="Download" :label="t('common.download')" size="sm" @click.stop="handleDownloadMedia(media)" />
                        <AppIconButton
                            :icon="Trash2"
                            :label="t('familyAlbums.deleteFile')"
                            variant="danger"
                            size="sm"
                            @click.stop="handleDeleteMedia(media.albumMediaId)" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <template v-if="activeTab === MEDIA_TYPE.DOCUMENT">
              <div class="rounded-[1.75rem] border border-slate-200 bg-slate-50/70 p-3">
                <div class="grid gap-3">
                  <div v-for="media in safeMedia" :key="media.albumMediaId"
                    class="group flex items-center justify-between rounded-[1.25rem] border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:border-slate-300 hover:shadow-md">
                    <div class="flex min-w-0 items-center gap-4">
                      <div
                        class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-100 bg-amber-50 text-amber-600 transition-colors group-hover:bg-amber-100">
                        <FileText :size="22" />
                      </div>
                      <div class="min-w-0">
                        <h4 class="line-clamp-1 font-black text-slate-800">{{ media.title || t('familyAlbums.untitledDocument') }}
                        </h4>
                        <p class="mt-1 flex flex-wrap items-center gap-2 text-xs font-bold text-slate-400">
                          <span class="rounded-full bg-slate-100 px-2.5 py-1">{{ media.mimeType }}</span>
                          <span>{{ formatByte(media.fileSizeBytes) }}</span>
                        </p>
                      </div>
                    </div>

                    <div class="flex items-center gap-2">
                      <AppIconButton :icon="Eye" :label="t('familyAlbums.preview')" variant="brand" size="sm" @click.stop="openPreviewDocsModal(media)" />
                      <AppIconButton :icon="Download" :label="t('common.download')" size="sm" @click.stop="handleDownloadMedia(media)" />
                      <AppIconButton
                          :icon="Trash2"
                          :label="t('familyAlbums.deleteFile')"
                          variant="danger"
                          size="sm"
                          @click.stop="handleDeleteMedia(media.albumMediaId)" />
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <template v-if="activeTab === MEDIA_TYPE.LINK">
              <div class="rounded-[1.75rem] border border-slate-200 bg-slate-50/70 p-3">
                <div class="grid gap-3">
                  <div v-for="media in safeMedia" :key="media.albumMediaId"
                    class="group flex min-w-0 items-center justify-between overflow-hidden rounded-[1.25rem] border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:border-slate-300 hover:shadow-md">
                    <div class="flex min-w-0 flex-1 items-center gap-4 overflow-hidden">
                      <div
                        class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-brand-soft bg-brand-soft text-brand transition-colors group-hover:bg-brand-soft">
                        <Link :size="22" />
                      </div>
                      <div class="min-w-0 flex-1 overflow-hidden">
                        <h4 class="truncate font-black text-slate-800">{{ media.title || t('familyAlbums.untitledLink') }}</h4>
                        <a :href="media.mediaUrl" target="_blank" :title="media.mediaUrl"
                          class="mt-1 block truncate text-xs font-bold text-brand hover:text-brand transition-colors">
                          {{ media.mediaUrl }}
                        </a>
                      </div>
                    </div>

                    <div class="flex items-center gap-2 shrink-0">
                      <a :href="media.mediaUrl" target="_blank"
                        class="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 transition hover:border-brand/25 hover:bg-brand-soft hover:text-brand">
                        <Eye :size="16" />
                      </a>
                      <AppIconButton
                          :icon="Trash2"
                          :label="t('familyAlbums.deleteFile')"
                          variant="danger"
                          size="sm"
                          @click.stop="handleDeleteMedia(media.albumMediaId)" />
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes fade-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes slide-in-from-right-10 {
  from {
    transform: translateX(2.5rem);
    opacity: 0;
  }

  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes zoom-in-95 {
  from {
    transform: scale(0.95);
    opacity: 0;
  }

  to {
    transform: scale(1);
    opacity: 1;
  }
}

.animate-in {
  animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  animation-fill-mode: both;
}

.fade-in {
  animation-name: fade-in;
}

.slide-in-from-right-10 {
  animation-name: slide-in-from-right-10;
}

.zoom-in-95 {
  animation-name: zoom-in-95;
}
</style>

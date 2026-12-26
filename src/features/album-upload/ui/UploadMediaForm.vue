<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { computed, ref } from 'vue'
import { Upload, X, Image as ImageIcon, Video, FileText, Plus, CloudUpload, Scroll, Trash2, ArrowLeft } from 'lucide-vue-next'
import { formatByte } from '@/shared/utils/format-byte'
import { useUploadMultipleAlbumMediaMutation } from '@/entities/album/api/useAlbum'
import { notify } from '@/shared/utils/notify'
import { useFamilySubscriptionStore } from '@/entities/subscription/model/useFamilySubscriptionStore'
import { t } from '@/shared/i18n'

const props = defineProps<{
    show: boolean
    albumId: number | null
}>()

const emit = defineEmits<{
    close: []
    success: []
}>()

const isDragging = ref(false)
const selectedFiles = ref<File[]>([])
const isUploading = ref(false)

const { mutate: uploadMediaMutation } = useUploadMultipleAlbumMediaMutation()
// check quota
const subStore = useFamilySubscriptionStore();

const acceptedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'video/mp4',
    'video/mpeg',
    'video/quicktime',
    'video/webm',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain'
]

const totalSize = computed(() =>
    selectedFiles.value.reduce((sum, file) => sum + file.size, 0)
)

const allFilesSize = computed(() => formatByte(totalSize.value))

const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return 'image'
    if (mimeType.startsWith('video/')) return 'video'
    return 'document'
}

const isDuplicateFile = (file: File) => {
    return selectedFiles.value.some(
        item =>
            item.name === file.name &&
            item.size === file.size &&
            item.lastModified === file.lastModified
    )
}

const addFiles = (files: File[]) => {
    const validFiles = files.filter(file => acceptedMimeTypes.includes(file.type))

    if (!validFiles.length) {
        notify.error(t('notify.info'), t('uploadMedia.unsupportedFile'))
        return
    }

    const newFiles = validFiles.filter(file => !isDuplicateFile(file))

    if (!newFiles.length) {
        notify.error(t('notify.info'), t('uploadMedia.theseFilesAreAlreadySelected'))
        return
    }

    selectedFiles.value.push(...newFiles)
}

const handleDragOver = (event: DragEvent) => {
    event.preventDefault()
    isDragging.value = true
}

const handleDragLeave = () => {
    isDragging.value = false
}

const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    isDragging.value = false

    const files = Array.from(event.dataTransfer?.files || [])
    addFiles(files)
}

const handleFileInputChange = (event: Event) => {
    const input = event.target as HTMLInputElement
    const files = Array.from(input.files || [])

    addFiles(files)

    input.value = ''
}

const removeFile = (index: number) => {
    selectedFiles.value.splice(index, 1)
}

const clearFiles = () => {
    selectedFiles.value = []
}

const handleClose = () => {
    clearFiles()
    emit('close')
}

const totalSizeMb = computed(() =>
    selectedFiles.value.reduce((sum, file) => sum + file.size, 0) / (1024 * 1024)
)


/** Kiểm tra dung lượng còn lại theo gói rồi tải các tệp đã chọn lên album. */
const handleUpload = () => {
    if (!subStore.guardUploadStorage(totalSizeMb.value)) return

    if (!props.albumId) {
        notify.error(t('notify.info'), t('uploadMedia.albumNotFound'))
        return
    }

    if (!selectedFiles.value.length) {
        notify.error(t('notify.info'), t('uploadMedia.pleaseChooseAFileTo'))
        return
    }

    isUploading.value = true
    uploadMediaMutation(
        {
            albumId: props.albumId,
            files: selectedFiles.value
        },
        {
            onSuccess: () => {
                notify.success(t('notify.info'), t('uploadMedia.fileUploadedSuccessfully'))
                clearFiles()
                emit('success')
                emit('close')
            },
            onError: () => {
                notify.error(t('notify.info'), t('uploadMedia.theVideoImageOrDocument'))
            },
            onSettled: () => {
                isUploading.value = false
            }
        }
    )
}
</script>

<template>
    <AppModal
        :open="show"
        :title="t('uploadMedia.addNewContent')"
        :subtitle="t('uploadMedia.addPreciousFootagePhotosAnd')"
        :icon="Upload"
        @close="handleClose"
    >
        <!-- Header -->

        <!-- Scrollable Content -->

            <!-- Drag Area -->
            <div :class="[
                'relative rounded-[2rem] border-2 border-dashed p-8 transition-all duration-300 group overflow-hidden',
                isDragging
                    ? 'border-amber-400 bg-amber-50/50 ring-4 ring-amber-500/5'
                    : 'border-slate-200 bg-white hover:border-amber-300 hover:bg-amber-50/10'
            ]" @dragover="handleDragOver" @dragleave="handleDragLeave" @drop="handleDrop">

                <!-- Ornament -->
                <div
                    class="absolute -bottom-4 -right-4 text-amber-900/[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-500">
                    <CloudUpload :size="120" />
                </div>

                <div class="relative flex flex-col items-center text-center">
                    <div :class="[
                        'mb-4 flex h-16 w-16 items-center justify-center rounded-2xl transition-all shadow-sm',
                        isDragging ? 'bg-amber-500 text-white scale-110' : 'bg-amber-50 text-amber-600'
                    ]">
                        <CloudUpload :size="32" />
                    </div>

                    <h4 class="text-sm font-black text-slate-800 uppercase tracking-widest">{{ t('uploadMedia.dropFilesHere') }}
                    </h4>
                    <p class="mt-1 text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{{ t('uploadMedia.orClickToChooseFrom') }}</p>

                    <label class="mt-5">
                        <input type="file" multiple :accept="acceptedMimeTypes.join(',')" class="hidden"
                            @change="handleFileInputChange" />
                        <span
                            class="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand px-6 py-2.5 text-xs font-bold text-white shadow-lg hover:bg-slate-800 transition-all active:scale-95">
                            <Plus :size="16" />
                            {{ t('uploadMedia.chooseFiles') }}
                        </span>
                    </label>
                </div>
            </div>

            <!-- Files List -->
            <div v-if="selectedFiles.length" class="mt-6 animate-in slide-in-from-bottom-2 duration-300">
                <div class="mb-3 flex items-center justify-between px-1">
                    <div class="flex items-center gap-2">
                        <div class="w-1 h-1 rounded-full bg-amber-500"></div>
                        <p class="text-[10px] font-bold text-slate-900 uppercase tracking-widest">
                            {{ t('uploadMedia.countFilesSelected', { count: selectedFiles.length }) }} <span class="text-slate-400 ml-1">({{
                                allFilesSize }})</span>
                        </p>
                    </div>
                    <AppButton :icon="Trash2" variant="danger-soft" size="sm" @click="clearFiles">
                        {{ t('uploadMedia.removeAll') }}
                    </AppButton>
                </div>

                <div class="space-y-2.5 max-h-56 custom-scrollbar pr-1">
                    <div v-for="(file, index) in selectedFiles"
                        :key="file.name + file.size + file.lastModified"
                        class="flex items-center justify-between rounded-2xl border border-amber-100/50 bg-white p-3 shadow-sm group hover:border-amber-200 transition-all">
                        <div class="flex min-w-0 items-center gap-3">
                            <div :class="[
                                'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                                getFileIcon(file.type) === 'image'
                                    ? 'bg-blue-50 text-blue-600'
                                    : getFileIcon(file.type) === 'video'
                                        ? 'bg-purple-50 text-purple-600'
                                        : 'bg-amber-50 text-amber-600'
                            ]">
                                <ImageIcon v-if="getFileIcon(file.type) === 'image'" :size="18" />
                                <Video v-else-if="getFileIcon(file.type) === 'video'" :size="18" />
                                <FileText v-else :size="18" />
                            </div>

                            <div class="min-w-0">
                                <p class="truncate text-xs font-bold text-slate-800">{{ file.name }}</p>
                                <p class="text-[10px] font-bold text-slate-400 uppercase">
                                    {{ formatByte(file.size) }}
                                </p>
                            </div>
                        </div>

                        <AppIconButton
                            :icon="X"
                            :label="t('uploadMedia.removeThisFile')"
                            variant="danger"
                            size="sm"
                            class="shrink-0 opacity-0 group-hover:opacity-100"
                            @click="removeFile(index)" />
                    </div>
                </div>
            </div>

            <!-- Info Note -->
            <div
                class="mt-6 p-4 bg-amber-50/40 rounded-2xl border border-amber-100/30 flex items-start gap-3">
                <Scroll :size="16" class="text-amber-600 shrink-0 mt-0.5" />
                <div>
                    <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{{ t('uploadMedia.supportedFormats') }}</p>
                    <p class="text-[11px] font-bold text-slate-700 leading-relaxed">
                        JPG, PNG, WebP • MP4, MOV, WebM • PDF, DOC, XLS, PPT, TXT
                    </p>
                </div>
            </div>

        <!-- Upload progress -->
        <div v-if="isUploading">
            <div class="h-2 w-full overflow-hidden rounded-full bg-amber-100">
                <div class="h-full w-full animate-pulse rounded-full bg-amber-600"></div>
            </div>
            <p class="mt-1 text-center text-[10px] font-medium text-amber-700">{{ t('uploadMedia.uploadingCountFiles', { count: selectedFiles.length }) }}</p>
        </div>

        <!-- Fixed Footer Actions -->

        <!-- Decorative footer line -->

        <template #footer>
            <div class="flex items-center justify-end gap-3">
                <AppButton :icon="ArrowLeft" variant="secondary" @click="handleClose">
                    {{ t('common.back') }}
                </AppButton>

                <AppButton
                    :icon="Upload"
                    :loading="isUploading"
                    @click="handleUpload"
                    :disabled="!selectedFiles.length || isUploading">
                    {{ t('uploadMedia.startUpload') }}
                </AppButton>
            </div>
        </template>
    </AppModal>
</template>

<style scoped>

.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #3a3a2815;
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #3a3a2830;
}

.rounded-\[2\.5rem\]::before {
    content: '';
    position: absolute;
    top: 20px;
    left: 20px;
    width: 40px;
    height: 40px;
    border-top: 2px solid rgba(217, 119, 6, 0.08);
    border-left: 2px solid rgba(217, 119, 6, 0.08);
    border-radius: 12px 0 0 0;
    pointer-events: none;
}
</style>
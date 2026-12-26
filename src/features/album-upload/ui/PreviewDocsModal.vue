<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import type { AlbumMediaRes } from '@/shared/types/family/album.types'
import { formatByte } from '@/shared/utils/format-byte'
import { onBeforeUnmount, onMounted } from 'vue'
import { Download, FileText } from 'lucide-vue-next'
import { t } from '@/shared/i18n'

const props = defineProps<{
    show: boolean
    media: AlbumMediaRes | null
}>()

const emit = defineEmits<{
    close: []
}>()

const handleClose = () => {
    emit('close')
}

const handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
        handleClose()
    }
}

const getFileExtension = (mimeType: string): string => {
    const mimeMap: Record<string, string> = {
        'application/pdf': 'PDF',
        'application/msword': 'DOC',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
        'application/vnd.ms-excel': 'XLS',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'XLSX',
        'application/vnd.ms-powerpoint': 'PPT',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PPTX',
        'text/plain': 'TXT',
    }
    return mimeMap[mimeType] || 'FILE'
}

const isPdfDocument = (mimeType: string): boolean => {
    return mimeType === 'application/pdf'
}

onMounted(() => {
    window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
    <AppModal
        v-if="media"
        :open="show"
        :title="media.title || t('previewDocs.familyDocuments')"
        :subtitle="`${getFileExtension(media.mimeType)} • ${formatByte(media.fileSizeBytes)}`"
        :icon="FileText"
        size="full"
        flush
        @close="handleClose"
    >
        <div class="flex min-h-[60vh] flex-1 flex-col overflow-hidden bg-slate-900">
            <!-- Header -->

            <!-- Media Content -->
            <div class="flex-1 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.03),transparent_70%)] p-4 md:p-8 overflow-hidden min-h-0">
                <!-- PDF Preview -->
                <template v-if="isPdfDocument(media.mimeType)">
                    <iframe :src="`${media.mediaUrl}#toolbar=1`" class="flex-1 w-full rounded-2xl border border-white/5 shadow-2xl bg-white/5" />
                </template>

                <!-- Other documents -->
                <template v-else>
                    <div class="flex flex-col items-center justify-center gap-8 text-center max-w-sm">
                        <div class="relative">
                            <div class="absolute inset-0 bg-amber-500/20 blur-3xl rounded-full"></div>
                            <div class="relative flex h-28 w-28 items-center justify-center rounded-[2rem] bg-white/5 border border-white/10 text-amber-500 shadow-2xl">
                                <FileText :size="56" />
                            </div>
                        </div>
                        <div>
                            <h3 class="text-2xl font-black text-white tracking-tight">{{ media.title || t('previewDocs.document') }}</h3>
                            <p class="mt-2 text-xs font-bold text-white/40 uppercase tracking-widest">
                                {{ getFileExtension(media.mimeType) }} • {{ formatByte(media.fileSizeBytes) }}
                            </p>
                        </div>
                        <a :href="media.mediaUrl" target="_blank" rel="noopener noreferrer"
                            class="flex items-center justify-center gap-3 rounded-2xl bg-white text-slate-900 px-8 py-3.5 text-xs font-black uppercase tracking-widest transition-all hover:bg-amber-400 active:scale-95 shadow-xl shadow-white/5">
                            <Download :size="18" />
                            {{ t('previewDocs.downloadNow') }}
                        </a>
                    </div>
                </template>
            </div>

            <!-- Footer Description -->
            <div v-if="media.description" class="shrink-0 px-8 py-5 bg-white/[0.02] border-t border-white/5">
                <p class="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-2">{{ t('common.memoryNotes') }}</p>
                <p class="text-sm leading-relaxed text-white/70 font-medium">
                    {{ media.description }}
                </p>
            </div>

            <!-- Decorative footer line -->
        </div>

        <template #footer>
            <div class="flex items-center justify-end gap-3">
                <a :href="media.mediaUrl" target="_blank" rel="noopener noreferrer"
                    class="flex items-center gap-2 px-5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border border-white/10 transition-all active:scale-95"
                >
                    <Download :size="16" />
                    <span class="text-[10px] font-bold uppercase tracking-widest">{{ t('common.download') }}</span>
                </a>
            </div>
        </template>
    </AppModal>
</template>

<style scoped>

.rounded-\[2\.5rem\]::before {
    content: '';
    position: absolute;
    top: 20px;
    left: 20px;
    width: 40px;
    height: 40px;
    border-top: 1px solid rgba(255, 255, 255, 0.05);
    border-left: 1px solid rgba(255, 255, 255, 0.05);
    border-radius: 12px 0 0 0;
    pointer-events: none;
}
</style>
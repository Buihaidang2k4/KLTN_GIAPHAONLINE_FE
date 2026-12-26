<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import type { AlbumMediaRes } from '@/shared/types/family/album.types'
import { formatByte } from '@/shared/utils/format-byte'
import { onBeforeUnmount, onMounted } from 'vue'
import { Download, ImageIcon } from 'lucide-vue-next'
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
      :title="media.title || t('previewImage.familyMoments')"
      :subtitle="`${media.mimeType.split('/')[1]} • ${formatByte(media.fileSizeBytes)}`"
      :icon="ImageIcon"
      size="full"
      flush
      @close="handleClose"
  >
      <div class="flex min-h-[60vh] flex-1 flex-col overflow-hidden bg-slate-900">
          <!-- Header -->

          <!-- Media Content -->
          <div class="flex-1 flex items-center justify-center bg-[radial-gradient(circle_at_center,rgba(255,191,36,0.03),transparent_70%)] p-4 md:p-8 overflow-hidden">
              <div class="relative group h-full w-full flex items-center justify-center">
                  <img
                      :src="media.mediaUrl"
                      :alt="media.title"
                      class="max-h-full w-auto max-w-full rounded-2xl object-contain shadow-2xl transition duration-700 group-hover:scale-[1.01]"
                  />
              </div>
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
              <a
                  :href="media.mediaUrl"
                  target="_blank"
                  rel="noopener noreferrer"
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

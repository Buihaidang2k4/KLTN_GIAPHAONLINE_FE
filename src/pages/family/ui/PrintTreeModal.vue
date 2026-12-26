<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { FileCode, FileText, Image as ImageIcon, Printer } from 'lucide-vue-next'
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import { notify } from '@/shared/utils/notify'
import { t } from '@/shared/i18n'
import { PRINT_TEMPLATES, buildFrameSvg, frameArt, svgToDataUrl } from '@/pages/family/model/print-templates'
import { downloadPrint, pageFor, renderPrint, type PaperSize, type TreeSnapshot } from '@/pages/family/model/print-render'

/** Hộp thoại chọn mẫu khung, xem trước và tải bản in gia phả. */
const props = defineProps<{
  open: boolean
  familyName?: string
  /** Chụp cây hiện tại thành SVG (không kèm nền). */
  capture: () => Promise<TreeSnapshot>
}>()

const emit = defineEmits<{ (e: 'close'): void; (e: 'exportSvg'): void }>()

const PAPERS: PaperSize[] = ['A3', 'A2', 'A1', 'A0']

const selectedId = ref(PRINT_TEMPLATES[0]!.id)
const paper = ref<PaperSize>('A2')
const title = ref('')
const subtitle = ref('')
const couplet1 = ref('')
const couplet2 = ref('')
const tree = shallowRef<TreeSnapshot | null>(null)
const preview = ref('')
const busy = ref(false)

const template = computed(() => PRINT_TEMPLATES.find(item => item.id === selectedId.value)!)
const text = computed(() => ({
  title: title.value,
  subtitle: subtitle.value,
  couplets: [couplet1.value, couplet2.value] as [string, string],
}))

const thumbnails = computed(() => PRINT_TEMPLATES.map(item => {
  const page = pageFor(tree.value, item)
  return { id: item.id, src: frameArt(item.id, page) ?? svgToDataUrl(buildFrameSvg(item, page, 320)) }
}))

watch(() => props.open, async (open) => {
  if (!open) return
  title.value = t('printTree.defaultTitle')
  subtitle.value = props.familyName ?? ''
  couplet1.value = t('printTree.couplet1')
  couplet2.value = t('printTree.couplet2')
  preview.value = ''
  tree.value = null
  try {
    tree.value = await props.capture()
  } catch (error) {
    console.error(error)
    notify.error(t('notify.info'), t('printTree.failed'))
    emit('close')
  }
})

// Vẽ lại bản xem trước, bỏ qua kết quả cũ nếu người dùng đã đổi tiếp
let renderId = 0
watch([template, tree, text], async () => {
  const snapshot = tree.value
  if (!snapshot) return
  const id = ++renderId
  try {
    const canvas = await renderPrint(template.value, snapshot, text.value, 1400)
    if (id === renderId) preview.value = canvas.toDataURL('image/jpeg', 0.9)
  } catch (error) {
    console.error(error)
  }
})

async function download(format: 'pdf' | 'png') {
  if (!tree.value || busy.value) return
  busy.value = true
  try {
    await downloadPrint(format, paper.value, template.value, tree.value, text.value, 'Gia-pha')
    notify.success(t('notify.info'), t('printTree.done'))
  } catch (error) {
    console.error(error)
    notify.error(t('notify.info'), t('printTree.failed'))
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <AppModal :open="open" :title="t('printTree.heading')" :subtitle="t('printTree.hint')" :icon="Printer" size="full"
    @close="emit('close')">
    <div class="grid gap-5 lg:grid-cols-[280px_1fr]">
      <div class="grid max-h-[30vh] grid-cols-3 content-start gap-2 overflow-y-auto pr-1 lg:max-h-[62vh] lg:grid-cols-2" role="radiogroup"
        :aria-label="t('printTree.heading')">
        <button v-for="item in thumbnails" :key="item.id" type="button" role="radio"
          :aria-checked="item.id === selectedId"
          class="cursor-pointer rounded-lg border-2 p-1 text-center transition-colors"
          :class="item.id === selectedId ? 'border-brand bg-brand-soft' : 'border-transparent hover:border-slate-300'"
          @click="selectedId = item.id">
          <img :src="item.src" alt="" class="w-full rounded">
          <span class="mt-1 block text-xs font-semibold text-ink">{{ t(`printTree.templates.${item.id}`) }}</span>
        </button>
      </div>

      <div class="min-w-0">
        <div class="flex h-[46vh] items-center justify-center rounded-lg bg-slate-100 p-3">
          <img v-if="preview" :src="preview" :alt="t(`printTree.templates.${selectedId}`)"
            class="max-h-full max-w-full shadow-lg">
          <p v-else class="text-sm text-ink-muted">{{ t('printTree.preparing') }}</p>
        </div>

        <div class="mt-3 grid gap-3 sm:grid-cols-2">
          <label class="text-xs font-semibold text-ink-muted">{{ t('printTree.titleLabel') }}
            <input v-model.lazy="title" class="app-control mt-1 w-full" maxlength="40">
          </label>
          <label class="text-xs font-semibold text-ink-muted">{{ t('printTree.subtitleLabel') }}
            <input v-model.lazy="subtitle" class="app-control mt-1 w-full" maxlength="80">
          </label>
          <template v-if="template.couplets">
            <label class="text-xs font-semibold text-ink-muted">{{ t('printTree.coupletRight') }}
              <input v-model.lazy="couplet1" class="app-control mt-1 w-full" maxlength="60">
            </label>
            <label class="text-xs font-semibold text-ink-muted">{{ t('printTree.coupletLeft') }}
              <input v-model.lazy="couplet2" class="app-control mt-1 w-full" maxlength="60">
            </label>
          </template>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="flex flex-wrap items-center justify-end gap-2">
        <label class="mr-auto flex items-center gap-2 text-sm font-semibold text-ink-muted">
          {{ t('printTree.paper') }}
          <select v-model="paper" class="app-control w-24">
            <option v-for="size in PAPERS" :key="size" :value="size">{{ size }}</option>
          </select>
        </label>
        <AppButton :icon="FileCode" variant="ghost" :disabled="!tree" @click="emit('exportSvg')">
          {{ t('familyChartViewer.exportSvg') }}
        </AppButton>
        <AppButton :icon="ImageIcon" variant="secondary" :disabled="!tree || busy" @click="download('png')">
          {{ t('familyChartViewer.exportPng') }}
        </AppButton>
        <AppButton :icon="FileText" :disabled="!tree || busy" @click="download('pdf')">
          {{ busy ? t('printTree.preparing') : t('printTree.downloadPdf') }}
        </AppButton>
      </div>
    </template>
  </AppModal>
</template>

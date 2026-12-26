<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, useId, watch, type Component } from 'vue'
import { X } from 'lucide-vue-next'
import AppIconButton from './AppIconButton.vue'
import { t } from '@/shared/i18n'

/**
 * Hộp thoại chung của ứng dụng: đóng bằng ESC hoặc bấm ra ngoài, khoá cuộn trang,
 * giữ tiêu điểm bàn phím bên trong và trả tiêu điểm về chỗ cũ khi đóng.
 */
interface Props {
  open: boolean
  title?: string
  /** Tên hộp thoại cho trình đọc màn hình khi không dùng tiêu đề mặc định. */
  ariaLabel?: string
  subtitle?: string
  icon?: Component
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  /** Nội dung tự quản lý cuộn và lề (bố cục nhiều cột, xem ảnh...). */
  flush?: boolean
  /** Cho phép đóng khi bấm ra ngoài. */
  closeOnBackdrop?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  flush: false,
  closeOnBackdrop: true,
})

const emit = defineEmits<{
  (e: 'close'): void
}>()

const SIZE_CLASSES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-6xl',
} as const

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** Các hộp thoại đang mở; chỉ hộp trên cùng phản hồi bàn phím. */
const stack = ((globalThis as { __modalStack?: symbol[] }).__modalStack ??= [])
const id = Symbol('modal')
const titleId = useId()
const panel = ref<HTMLElement | null>(null)
const sizeClass = computed(() => SIZE_CLASSES[props.size])
let previousFocus: HTMLElement | null = null

function focusableElements(): HTMLElement[] {
  return panel.value ? Array.from(panel.value.querySelectorAll<HTMLElement>(FOCUSABLE)) : []
}

function handleKeydown(event: KeyboardEvent) {
  if (stack[stack.length - 1] !== id) return
  if (event.key === 'Escape') {
    emit('close')
    return
  }
  if (event.key !== 'Tab') return

  const items = focusableElements()
  const first = items[0]
  const last = items[items.length - 1]
  if (!first || !last) return
  const active = document.activeElement
  const outside = !panel.value?.contains(active)

  if (event.shiftKey && (active === first || active === panel.value || outside)) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && (active === last || outside)) {
    event.preventDefault()
    first.focus()
  }
}

function activate() {
  if (stack.includes(id)) return
  previousFocus = document.activeElement as HTMLElement | null
  stack.push(id)
  document.body.style.overflow = 'hidden'
  document.addEventListener('keydown', handleKeydown)
  nextTick(() => panel.value?.focus())
}

function deactivate() {
  const index = stack.indexOf(id)
  if (index < 0) return
  stack.splice(index, 1)
  if (!stack.length) document.body.style.overflow = ''
  document.removeEventListener('keydown', handleKeydown)
  previousFocus?.focus()
}

watch(() => props.open, (open) => (open ? activate() : deactivate()), { immediate: true })
onUnmounted(deactivate)
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-sm sm:p-6"
        @mousedown.self="closeOnBackdrop && emit('close')"
      >
        <div
          ref="panel"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
          :aria-label="title ? undefined : ariaLabel"
          :aria-labelledby="title ? titleId : undefined"
          :class="['flex max-h-full w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl outline-none', sizeClass]"
        >
          <header v-if="title" class="flex shrink-0 items-start gap-3 border-b border-line px-5 py-4 sm:px-6">
            <span v-if="icon" class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <component :is="icon" class="size-5" aria-hidden="true" />
            </span>
            <div class="min-w-0 flex-1">
              <h2 :id="titleId" class="text-lg font-bold leading-snug text-ink">{{ title }}</h2>
              <p v-if="subtitle" class="mt-0.5 text-sm leading-relaxed text-ink-muted">{{ subtitle }}</p>
            </div>
            <AppIconButton :icon="X" :label="t('common.close')" size="sm" @click="emit('close')" />
          </header>

          <div :class="flush ? 'flex min-h-0 flex-1 flex-col overflow-hidden' : 'min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6'">
            <slot />
          </div>

          <footer v-if="$slots.footer" class="shrink-0 border-t border-line bg-surface-muted/50 px-5 py-4 sm:px-6">
            <slot name="footer" />
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

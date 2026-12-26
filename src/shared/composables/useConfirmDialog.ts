import { ref } from 'vue'
import { t } from '@/shared/i18n'

export type ConfirmOptions = {
  title?: string
  description?: string
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'warning' | 'info' | 'success'
}

/** Hộp xác nhận dạng promise: `await askConfirm(...)` trả về true khi người dùng đồng ý. */
export function useConfirmDialog() {
  const show = ref(false)
  const isLoading = ref(false)
  const title = ref(t('confirmDialog.confirmAction'))
  const description = ref('')
  const confirmText = ref(t('confirmDialog.confirm'))
  const cancelText = ref(t('common.cancel2'))
  const variant = ref<ConfirmOptions['variant']>('danger')

  let resolveFn: ((value: boolean) => void) | null = null

  const askConfirm = (opts: ConfirmOptions = {}) => {
    title.value = opts.title ?? t('confirmDialog.confirmAction')
    description.value = opts.description ?? ''
    confirmText.value = opts.confirmText ?? t('confirmDialog.confirm')
    cancelText.value = opts.cancelText ?? t('common.cancel2')
    variant.value = opts.variant ?? 'danger'
    show.value = true
    return new Promise<boolean>((resolve) => {
      resolveFn = resolve
    })
  }

  const onConfirm = () => {
    show.value = false
    resolveFn?.(true)
    resolveFn = null
  }

  const onClose = () => {
    show.value = false
    resolveFn?.(false)
    resolveFn = null
  }

  return {
    show,
    isLoading,
    title,
    description,
    confirmText,
    cancelText,
    variant,
    askConfirm,
    onConfirm,
    onClose,
  }
}

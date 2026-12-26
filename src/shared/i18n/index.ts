import { createI18n } from 'vue-i18n'

import vi from './locales/vi.json'
import enJson from './locales/en.json'

export type AppLocale = 'vi' | 'en'

const STORAGE_KEY = 'app_locale'

// Kiểu lấy từ bản tiếng Việt: thiếu một khoá tiếng Anh là lỗi biên dịch.
const en: typeof vi = enJson

export function getStoredLocale(): AppLocale {
  return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'vi'
}

export const i18n = createI18n({
  legacy: false,
  locale: getStoredLocale(),
  fallbackLocale: 'vi',
  warnHtmlMessage: false,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- tránh suy kiểu đệ quy trên hàng nghìn khoá
  messages: { vi, en } as any,
})

/** Dùng được cả ngoài component (store, service, schema). Trong template vẫn phản ứng khi đổi ngôn ngữ. */
export const t = i18n.global.t

export const currentLocale = () => i18n.global.locale.value as AppLocale

/** Mã vùng để định dạng ngày và số. en-GB giữ thứ tự ngày/tháng/năm như tiếng Việt. */
export const localeTag = () => (currentLocale() === 'en' ? 'en-GB' : 'vi-VN')

export function setDocumentLang(locale: AppLocale) {
  document.documentElement.lang = locale
}

export function setLocale(next: AppLocale) {
  i18n.global.locale.value = next
  localStorage.setItem(STORAGE_KEY, next)
  setDocumentLang(next)
}

setDocumentLang(getStoredLocale())

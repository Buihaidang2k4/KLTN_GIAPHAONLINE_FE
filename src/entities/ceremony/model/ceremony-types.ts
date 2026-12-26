import { t } from '@/shared/i18n'

/**
 * Loại phong tục được lưu nguyên văn tiếng Việt trong DB, nên giá trị giữ nguyên
 * ở mọi ngôn ngữ; chỉ nhãn hiển thị được dịch.
 */
const CEREMONY_TYPE_KEYS: Record<string, string> = {
  'Hỷ sự': 'ceremonyType.wedding',
  'Tang lễ': 'ceremonyType.funeral',
  'Lễ Tết': 'ceremonyType.lunarNewYear',
  'Cúng giỗ': 'ceremonyType.deathAnniversary',
  'Sinh nhật': 'ceremonyType.birthday',
  'Mừng thọ': 'ceremonyType.longevity',
  'Khánh thành': 'ceremonyType.inauguration',
  'Tân gia': 'ceremonyType.housewarming',
  'Tâm linh': 'ceremonyType.spiritual',
  'Gia đình': 'ceremonyType.family',
  'Truyền thống': 'ceremonyType.traditional',
  'Khác': 'ceremonyType.other',
}

export const OTHER_CEREMONY_TYPE = 'Khác'

/** Nhãn theo ngôn ngữ hiện tại; loại do người dùng tự đặt thì giữ nguyên. */
export function ceremonyTypeLabel(value?: string | null): string {
  const type = value || OTHER_CEREMONY_TYPE
  const key = CEREMONY_TYPE_KEYS[type]
  return key ? t(key) : type
}

export function ceremonyTypeOptions() {
  return Object.keys(CEREMONY_TYPE_KEYS).map((value) => ({ value, label: ceremonyTypeLabel(value) }))
}

/** Cột `is_active` của mọi bảng ở backend: 1 = đang hoạt động, 0 = ngừng hoạt động. */
export const ACTIVE = 1
export const INACTIVE = 0

export type ActiveFlag = typeof ACTIVE | typeof INACTIVE

export const toActiveFlag = (on: boolean): ActiveFlag => (on ? ACTIVE : INACTIVE)

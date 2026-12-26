import { toValue, type MaybeRefOrGetter } from 'vue'
import type { PageParams } from '@/shared/types/page-response.types'

/** Điền mặc định cho tham số phân trang, để khoá cache của cùng một trang luôn giống nhau. */
export function normalizePageParams(params?: MaybeRefOrGetter<PageParams | undefined>, defaultSort = 'createdAt,desc') {
    const value = toValue(params)

    return {
        page: value?.page ?? 0,
        size: value?.size ?? 10,
        sort: value?.sort ?? defaultSort,
    }
}

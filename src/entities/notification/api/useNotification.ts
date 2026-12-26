import { notificationService } from "@/shared/api/notification.service";
import type { PageParams } from "@/shared/types/page-response.types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { computed, toValue, type MaybeRefOrGetter, type Ref } from "vue";
import { normalizePageParams } from '@/shared/lib/pagination/normalize-page-params'

export const notificationKey = {
    all: ['notification'] as const,

    lists: () => [...notificationKey.all, 'list'] as const,

    list: (
        params?: MaybeRefOrGetter<PageParams>,
        isUnread?: boolean
    ) => [
            ...notificationKey.lists(),
            isUnread ? 'unread' : 'all',
            toValue(params)?.page ?? 0,
            toValue(params)?.size ?? 10,
            toValue(params)?.sort ?? ''
        ],

    count: () => [...notificationKey.all, 'count'] as const
}

export const useNotificationsQuery = (
    params?: MaybeRefOrGetter<PageParams>,
    refetchInterval?: Ref<number | false>
) => {
    const normalizedParams = computed(() => normalizePageParams(params))

    return useQuery({
        queryKey: computed(() => notificationKey.list(normalizedParams)),
        queryFn: () => notificationService.getNotifications(normalizedParams),
        refetchInterval,
        // Tín hiệu đẩy đến lúc chuông không hiển thị thì không ai xử lý, nên hiện lại là tải lại.
        refetchOnMount: 'always',
    })
}


/** Tổng số chưa đọc của cả hộp thư, không chỉ trang đang hiển thị. */
export const useUnreadCountQuery = (refetchInterval?: Ref<number | false>) =>
    useQuery({
        queryKey: notificationKey.count(),
        queryFn: () => notificationService.countUnreadNotifications(),
        refetchInterval,
        refetchOnMount: 'always',
    })

export const useMarkAsReadMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            notificationId,
        }: {
            notificationId: number
        }) => notificationService.markAsRead(notificationId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: notificationKey.all })
        }
    })
}

export const useMarkAllAsReadMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: () => notificationService.markAllAsRead(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: notificationKey.all })
        }
    })
}

export const useDeleteNotificationMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            notificationId,
        }: {
            notificationId: number
        }) => notificationService.deleteNotification(notificationId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: notificationKey.all })
        }
    })
}

export const useDeleteAllNotificationsMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: () => notificationService.deleteAllNotifications(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: notificationKey.all })
        }
    })
}

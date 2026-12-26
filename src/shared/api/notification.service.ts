import type { ApiResponse } from "@/shared/types/api-response.types";
import type { PageParams, PageResponse } from "@/shared/types/page-response.types";
import type { NotificationRes } from "@/shared/types/notification/notification.types";
import api from "@/shared/api/http-client";
import { toValue, type MaybeRefOrGetter } from "vue";

export const notificationService = {
    getNotifications: async (
        params?: MaybeRefOrGetter<PageParams>
    ): Promise<ApiResponse<PageResponse<NotificationRes>>> => {
        const resolvedParams = toValue(params);
        const res = await api.get<ApiResponse<PageResponse<NotificationRes>>>('/notifications', {
            params: {
                page: resolvedParams?.page ?? 0,
                size: resolvedParams?.size ?? 10,
                sort: resolvedParams?.sort
            }
        });
        return res.data;
    },


    countUnreadNotifications: async (): Promise<ApiResponse<number>> => {
        const res = await api.get<ApiResponse<number>>('/notifications/unread-count');
        return res.data;
    },

    markAsRead: async (
        notificationId: MaybeRefOrGetter<number>,
    ): Promise<ApiResponse<NotificationRes>> => {
        const res = await api.patch<ApiResponse<NotificationRes>>(`/notifications/${toValue(notificationId)}/read`);
        return res.data;
    },

    markAllAsRead: async (): Promise<ApiResponse<void>> => {
        const res = await api.patch<ApiResponse<void>>('/notifications/read-all');
        return res.data;
    },

    deleteAllNotifications: async (): Promise<ApiResponse<void>> => {
        const res = await api.delete<ApiResponse<void>>('/notifications');
        return res.data;
    },

    deleteNotification: async (
        notificationId: MaybeRefOrGetter<number>,
    ): Promise<ApiResponse<void>> => {
        const res = await api.delete<ApiResponse<void>>(`/notifications/${toValue(notificationId)}`);
        return res.data;
    },
}

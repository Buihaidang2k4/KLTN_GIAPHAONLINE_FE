import type { NotificationType } from '@/shared/constants/type.constants'
export type { NotificationType } from '@/shared/constants/type.constants'

export interface NotificationRes {
    notificationId: number;
    recipientAccountId: number;
    recipientName: string;
    senderAccountId: number | null;
    senderName: string | null;
    type: NotificationType;
    title: string;
    content: string;
    isRead: boolean;
    referenceId: number | null;
    referenceType: string | null;
    actionUrl: string | null;
    createdAt: string;
    readAt: string | null;
}

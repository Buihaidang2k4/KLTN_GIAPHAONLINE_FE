<script setup lang="ts">
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { Bell, CheckCheck, Trash2, Info, AlertTriangle, CheckCircle, XCircle } from 'lucide-vue-next'
import { useWebSocket } from '@/shared/composables/websocket/useWebSocket'
import {
    notificationKey,
    useDeleteAllNotificationsMutation,
    useDeleteNotificationMutation,
    useMarkAllAsReadMutation,
    useMarkAsReadMutation,
    useNotificationsQuery,
    useUnreadCountQuery,
} from '@/entities/notification/api/useNotification'
import { useQueryClient } from '@tanstack/vue-query'
import { useConfirmDialog } from '@/shared/composables/useConfirmDialog'
import ConfirmForm from '@/shared/ui/ConfirmForm.vue'
import { usePagination } from '@/shared/composables/common/usePagination'
import AppPaginationNotification from '@/shared/ui/AppPaginationNotification.vue'
import type { NotificationRes } from '@/shared/types/notification/notification.types'
import { t, localeTag } from '@/shared/i18n'

const {
    pagination,
    setTotalPages,
    hasNextPage,
    hasPrevPage,
    nextPage,
    prevPage,
} = usePagination(5, 0);

const queryClient = useQueryClient()
const { signal, connected, connect } = useWebSocket()
// Socket đứt thì không nhận được tín hiệu đẩy, nên hỏi server định kỳ cho đến khi nối lại được.
const pollInterval = computed(() => (connected.value ? false : 60_000))
const { data: notificationsData } = useNotificationsQuery(pagination, pollInterval);
const { data: unreadData } = useUnreadCountQuery(pollInterval);
const markAsReadMutation = useMarkAsReadMutation();
const markAllAsReadMutation = useMarkAllAsReadMutation();
const deleteNotificationMutation = useDeleteNotificationMutation();
const deleteAllMutation = useDeleteAllNotificationsMutation();
const { show, isLoading, title, description, confirmText, cancelText, variant, askConfirm, onConfirm, onClose } =
    useConfirmDialog()

const items = computed<NotificationRes[]>(() => notificationsData.value?.data?.items ?? [])
const unreadCount = computed(() => unreadData.value?.data ?? 0)

watch(
    () => notificationsData.value?.data?.totalPages,
    (total) => setTotalPages(total || 0),
    { immediate: true }
);

// Tin đẩy qua WebSocket chỉ là tín hiệu: danh sách và số chưa đọc luôn lấy lại từ server
watch(signal, () => queryClient.invalidateQueries({ queryKey: notificationKey.all }))

// Đóng khi bấm ra ngoài
const isOpen = ref(false)
const notificationRef = ref<HTMLElement | null>(null)

const handleClickOutside = (event: MouseEvent) => {
    if (notificationRef.value && !notificationRef.value.contains(event.target as Node)) {
        isOpen.value = false
    }
}

onMounted(() => {
    connect()
    document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
})

const toggleDropdown = () => {
    isOpen.value = !isOpen.value
}

const markAsRead = (notification: NotificationRes) => {
    if (!notification.isRead) markAsReadMutation.mutate({ notificationId: notification.notificationId });
}

const markAllAsRead = () => markAllAsReadMutation.mutate();

const deleteNotification = (notificationId: number) => deleteNotificationMutation.mutate({ notificationId });

const clearAll = async () => {
    const confirmed = await askConfirm({
        title: t('notificationDropdown.deleteAllNotifications'),
        description: t('notificationDropdown.allYourNotificationsWillBe'),
        confirmText: t('common.delete'),
    })
    if (confirmed) deleteAllMutation.mutate()
}

// Format Time
const formatTime = (timeStr?: string) => {
    if (!timeStr) return t('dashboardWebConfig.justNow')
    try {
        const date = new Date(timeStr)
        return date.toLocaleTimeString(localeTag(), { hour: '2-digit', minute: '2-digit' }) + ' ' + date.toLocaleDateString(localeTag(), { day: '2-digit', month: '2-digit' })
    } catch {
        return timeStr
    }
}

// Icon helper based on type
const getIcon = (type?: string | number) => {
    switch (String(type ?? '').toLowerCase()) {
        case 'success': return CheckCircle
        case 'warning': return AlertTriangle
        case 'error': return XCircle
        default: return Info
    }
}

// Color helper based on type
const getIconColor = (type?: string | number) => {
    switch (String(type ?? '').toLowerCase()) {
        case 'success': return 'text-emerald-500 bg-emerald-50'
        case 'warning': return 'text-amber-500 bg-amber-50'
        case 'error': return 'text-rose-500 bg-rose-50'
        default: return 'text-blue-500 bg-blue-50'
    }
}
</script>

<template>
    <div class="relative" ref="notificationRef">
        <!-- Notification Button -->
        <button type="button" @click="toggleDropdown" :aria-expanded="isOpen"
            :aria-label="unreadCount > 0 ? t('notificationDropdown.notificationsUnreadcountUnread', { unreadCount }) : t('notify.info')"
            class="app-icon-btn app-icon-btn--md app-icon-btn--neutral relative">
            <Bell aria-hidden="true" />
            <span v-if="unreadCount > 0" aria-hidden="true"
                class="absolute right-0.5 top-0.5 flex min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold leading-4 text-white">
                {{ unreadCount > 99 ? '99+' : unreadCount }}
            </span>
        </button>

        <!-- Dropdown Panel -->
        <transition enter-active-class="transition ease-out duration-200" enter-from-class="opacity-0 translate-y-1"
            enter-to-class="opacity-100 translate-y-0" leave-active-class="transition ease-in duration-150"
            leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 translate-y-1">
            <div v-if="isOpen"
                class="max-sm:fixed max-sm:inset-x-2 max-sm:top-18 sm:absolute sm:right-0 sm:mt-2 sm:w-96 bg-white border border-slate-100 rounded-xl shadow-xl z-50 overflow-hidden">
                <!-- Header -->
                <div class="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <span class="text-sm font-semibold text-slate-800">{{ t('notify.info') }}</span>
                    <div class="flex gap-2">
                        <AppButton
                            :icon="CheckCheck"
                            variant="ghost"
                            size="sm"
                            v-if="unreadCount > 0"
                            @click="markAllAsRead"
                            :title="t('notificationDropdown.markAllAsRead')">
                            {{ t('notificationDropdown.allRead') }}
                        </AppButton>
                        <AppButton
                            :icon="Trash2"
                            variant="ghost"
                            size="sm"
                            v-if="items.length > 0"
                            @click="clearAll"
                            :title="t('notificationDropdown.deleteAll')">
                            {{ t('uploadMedia.removeAll') }}
                        </AppButton>
                    </div>
                </div>

                <!-- Notification List -->
                <div class="notification-list max-h-87.5 overflow-y-auto divide-y divide-slate-100">
                    <template v-if="items.length > 0">
                        <div v-for="item in items" :key="item.notificationId" role="button" tabindex="0"
                            class="p-4 hover:bg-slate-50/50 transition cursor-pointer flex gap-3 items-center group"
                            :class="{ 'bg-accent-soft/50': !item.isRead }" @click="markAsRead(item)" @keydown.enter="markAsRead(item)">
                            <!-- Icon -->
                            <div class="shrink-0">
                                <div class="w-8 h-8 rounded-lg flex items-center justify-center"
                                    :class="getIconColor(item.type)">
                                    <component :is="getIcon(item.type)" :size="16" />
                                </div>
                            </div>

                            <!-- Content -->
                            <div class="flex-1 min-w-0">
                                <div class="flex items-start justify-between gap-1 mb-1">
                                    <h4 class="text-xs font-semibold text-slate-800 truncate flex items-center gap-1.5"
                                        :class="{ 'font-bold': !item.isRead }">
                                        <span v-if="!item.isRead" class="relative flex h-2 w-2 shrink-0">
                                            <span
                                                class="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                            <span class="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                                        </span>
                                        {{ item.title || t('notificationDropdown.systemNotifications') }}
                                    </h4>
                                    <span class="text-[9px] text-slate-400 whitespace-nowrap">
                                        {{ formatTime(item.createdAt) }}
                                    </span>
                                </div>
                                <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                    {{ item.content }}
                                </p>
                            </div>

                            <!-- Action -->
                            <div class="shrink-0 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100">
                                <AppIconButton
                                    :icon="Trash2"
                                    :label="t('notificationDropdown.deleteNotification')"
                                    variant="danger"
                                    size="sm"
                                    @click.stop="deleteNotification(item.notificationId)" />
                            </div>
                        </div>
                    </template>

                    <!-- Empty State -->
                    <div v-else class="py-12 flex flex-col items-center justify-center text-center">
                        <div
                            class="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 mb-3">
                            <Bell :size="20" />
                        </div>
                        <span class="text-xs text-slate-400">{{ t('notificationDropdown.noNotifications') }}</span>
                    </div>
                </div>

                <!-- Pagination -->
                <div v-if="items.length > 0"
                    class="px-4 py-2 border-t border-slate-100 bg-slate-50/50 flex justify-end">
                    <AppPaginationNotification :page="pagination.page" :total-pages="pagination.totalPages"
                        :has-next="hasNextPage" :has-prev="hasPrevPage" @next="nextPage" @prev="prevPage" />
                </div>
            </div>
        </transition>

        <ConfirmForm :show="show" :is-loading="isLoading" :title="title" :description="description"
            :confirm-text="confirmText" :cancel-text="cancelText" :variant="variant" @close="onClose" @confirm="onConfirm" />
    </div>
</template>

<style scoped>
/* Custom scrollbar for dropdown */
.notification-list::-webkit-scrollbar {
    width: 4px;
}

.notification-list::-webkit-scrollbar-track {
    background: transparent;
}

.notification-list::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 2px;
}

.notification-list::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
}
</style>

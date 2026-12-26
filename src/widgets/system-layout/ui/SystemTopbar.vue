<script setup lang="ts">
import { Menu } from 'lucide-vue-next'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { useMobileNav } from '@/shared/composables/common/useMobileNav'
import AppButton from '@/shared/ui/AppButton.vue'
import { onMounted, onUnmounted, ref, computed } from 'vue'
import {
    User, LogOut,
    ChevronDown, ShieldCheck
} from 'lucide-vue-next'
import { useLogoutMutation } from '@/entities/user/api/useLogoutMutation';
import ConfirmForm from '@/shared/ui/ConfirmForm.vue';
import { notify } from '@/shared/utils/notify';
import NotificationDropdown from '@/widgets/notification-dropdown/ui/NotificationDropdown.vue';
import { LanguageSwitcher } from '@/shared/ui';
import { useMyInfoQuery } from '@/entities/user/api/useAccount';
import { t } from '@/shared/i18n'

const { isPhone, open: drawerOpen } = useMobileNav()
const isProfileOpen = ref(false)
const isConfirmLogoutOpen = ref(false)
const profileRef = ref<HTMLElement | null>(null)

const { data: myInfoData } = useMyInfoQuery()

const userProfile = computed(() => ({
    name: myInfoData.value?.data?.fullName || 'Admin',
    role: myInfoData.value?.data?.roles?.[0]?.name?.replace('ROLE_', '') || t('common.administrator'),
    avatar: myInfoData.value?.data?.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix'
}))

const toggleProfile = () => {
    isProfileOpen.value = !isProfileOpen.value
}

const handleClickOutside = (event: MouseEvent) => {
    if (profileRef.value && !profileRef.value.contains(event.target as Node)) {
        isProfileOpen.value = false
    }
}

onMounted(() => {
    document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
})

const { logout, isLoggingOut } = useLogoutMutation();

const handleLogout = () => {
    isProfileOpen.value = false;
    isConfirmLogoutOpen.value = true;
}

const confirmLogout = async () => {
    try {
        await logout();
    } catch {
        notify.error(t('topbar.signOutFailedPleaseTry'));
    } finally {
        isConfirmLogoutOpen.value = false;
    }
}
</script>

<template>
    <!-- TOPBAR -->
    <header
        class="sticky top-0 z-30 flex w-full shrink-0 items-center justify-between gap-3 overflow-visible border-b border-slate-200 bg-white/95 px-3 py-3 sm:px-4 backdrop-blur-md shadow-sm">

        <!-- LEFT -->
        <div class="flex min-w-0 items-center gap-2">
            <AppIconButton v-if="isPhone" :icon="Menu" :label="t('navBar.expandMenu')" @click="drawerOpen = true" />
            <div
                class="hidden h-10 w-10 items-center justify-center rounded-xl bg-brand shadow-sm sm:flex">
                <ShieldCheck class="text-white" :size="18" />
            </div>

            <div class="hidden min-w-0 flex-col leading-tight sm:flex">
                <h2 class="truncate text-sm font-semibold text-slate-800">{{ t('nav.systemAdmin') }}</h2>
                <span class="truncate text-[10px] uppercase tracking-[0.18em] text-slate-400">{{ t('systemTopbar.giaPhaOnlineSystem') }}</span>
            </div>
        </div>

        <!-- RIGHT -->
        <div class="flex shrink-0 items-center justify-end gap-2">

            <!-- NOTIFICATION -->
            <LanguageSwitcher />
            <NotificationDropdown />

            <!-- DIVIDER -->
            <div class="w-px h-4 bg-gray-200"></div>

            <!-- PROFILE -->
            <div class="relative" ref="profileRef">
                <button @click="toggleProfile"
                    class="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 shadow-sm transition hover:bg-slate-50">
                    <img :src="userProfile.avatar" class="h-9 w-9 rounded-xl border border-slate-200 object-cover" />

                    <div class="hidden md:flex flex-col leading-tight text-left">
                        <span class="text-xs font-semibold text-gray-700">
                            {{ userProfile.name }}
                        </span>
                        <span class="text-[10px] text-gray-400 uppercase">
                            {{ userProfile.role }}
                        </span>
                    </div>

                    <ChevronDown :size="14" class="text-gray-400 transition" :class="{ 'rotate-180': isProfileOpen }" />
                </button>

                <!-- DROPDOWN -->
                <div v-if="isProfileOpen"
                    class="absolute right-0 top-full z-60 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1 shadow-xl shadow-slate-200/70">
                    <div
                        class="border-b border-slate-100 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                        {{ t('family.navGroups.account') }}
                    </div>

                    <!-- ITEM -->
                    <RouterLink to="/family/account"
                        class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-muted transition hover:bg-surface-muted hover:text-ink">
                        <User :size="16" aria-hidden="true" /> {{ t('systemTopbar.myProfile') }}
                    </RouterLink>

                    <div class="h-px bg-gray-100 my-1"></div>

                    <AppButton :icon="LogOut" variant="danger-soft" size="sm" block @click="handleLogout">
            {{ t('nav.logout') }}
          </AppButton>
                </div>
            </div>
        </div>
    </header>

    <ConfirmForm :show="isConfirmLogoutOpen" :is-loading="isLoggingOut" :title="t('topbar.confirmSignOut')"
        :description="t('systemTopbar.areYouSureYouWant')" :confirm-text="t('nav.logout')" :cancel-text="t('common.cancel2')"
        variant="danger" @close="isConfirmLogoutOpen = false" @confirm="confirmLogout" />
</template>

<style scoped>
/* animation dropdown nhẹ */
</style>
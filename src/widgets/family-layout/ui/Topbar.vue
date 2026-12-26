<script setup lang="ts">
import AppButton from '@/shared/ui/AppButton.vue'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  ChevronDown,
  Settings,
  LogOut,
  Users,
  Menu,
} from 'lucide-vue-next'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { useMobileNav } from '@/shared/composables/common/useMobileNav'
import { useProfileQuery } from '@/entities/user/api/useProfileQuery'
import { useLogoutMutation } from '@/entities/user/api/useLogoutMutation';
import ConfirmForm from '@/shared/ui/ConfirmForm.vue';
import { notify } from '@/shared/utils/notify';
import { useAccount } from '@/entities/user/model/useAccount';
import { useFamilyStore } from '@/entities/family/model/useFamilyStore';
import { useFamiliesCurrentAccountQuery } from '@/entities/family/api/useFamily';
import NotificationDropdown from '@/widgets/notification-dropdown/ui/NotificationDropdown.vue'
import { LanguageSwitcher } from '@/shared/ui'
import { t } from '@/shared/i18n'

const { isPhone, open: drawerOpen } = useMobileNav()
const { user: profileData } = useProfileQuery();
const accountId = computed(() => profileData?.value?.accountId ?? null)
const { account } = useAccount(accountId);
const currentUser = computed(() => ({
  name: account.value?.fullName || "User",
  roles: account.value?.roles?.map((role: any) => role.name) || [],
  avatar: account.value?.avatarUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
}))

// show profile menu
const isProfileMenuOpen = ref(false)
const profileMenuRef = ref<HTMLElement | null>(null)

const toggleProfileMenu = () => {
  isProfileMenuOpen.value = !isProfileMenuOpen.value
}

const closeProfileMenu = () => {
  isProfileMenuOpen.value = false
}

const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as Node | null

  if (profileMenuRef.value && target && !profileMenuRef.value.contains(target)) {
    closeProfileMenu()
  }

  if (familyDropdownRef.value && target && !familyDropdownRef.value.contains(target)) {
    isFamilyDropdownOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})

// logout
const { logout, isLoggingOut } = useLogoutMutation();
const isConfirmingLogout = ref(false);

const confirmLogout = () => {
  isConfirmingLogout.value = true;
}

const handleLogout = async () => {
  try {
    await logout();
    isConfirmingLogout.value = false;
  } catch {
    notify.error(t('topbar.signOutFailedPleaseTry'));
    isConfirmingLogout.value = false;
  }
}

// Select family full app
const { data: familiesData } = useFamiliesCurrentAccountQuery();
const safeFamilies = computed(() => familiesData.value?.data?.items || []);

const familyStore = useFamilyStore();
const isFamilyDropdownOpen = ref(false)
const familyDropdownRef = ref<HTMLElement | null>(null)

const selectedFamily = computed(() => {
  return safeFamilies.value.find(family => family.familyId === familyStore.currentFamilyId)
    ?? safeFamilies.value[0]
    ?? null
})

// Chỉ chọn mặc định khi chưa có lựa chọn hoặc dòng họ đã lưu không còn truy cập được
watch(
  safeFamilies,
  (families) => {
    const stillAccessible = families.some(family => family.familyId === familyStore.currentFamilyId)
    const firstFamilyId = families[0]?.familyId
    if (!stillAccessible && firstFamilyId) familyStore.setFamily(firstFamilyId)
  },
  { immediate: true }
)

const toggleFamilyDropdown = () => {
  isFamilyDropdownOpen.value = !isFamilyDropdownOpen.value
}

const selectFamily = (familyId: number) => {
  familyStore.setFamily(familyId)
  isFamilyDropdownOpen.value = false
}

</script>

<template>
  <header
    class="topbar-vintage relative h-19 shrink-0 pb-2 flex items-center justify-between gap-2 px-2 md:px-8 sticky top-0 z-30 ">

    <div class="app-meander pointer-events-none absolute inset-x-0 -bottom-px opacity-40"></div>

    <div class="relative z-10 flex min-w-0 flex-1 items-center gap-2 md:gap-5">
      <AppIconButton v-if="isPhone" :icon="Menu" :label="t('navBar.expandMenu')" @click="drawerOpen = true" />
      <!-- Family Selection -->
      <div ref="familyDropdownRef" class="relative w-full min-w-0 max-w-52">
        <div
          class="rounded-xl border border-accent/30 bg-white/50 px-2 py-1.5 sm:px-3 shadow-[0_4px_12px_rgb(184 146 67 / 0.06)] transition-all hover:border-accent/40 hover:shadow-[0_6px_18px_rgb(184 146 67 / 0.1)] focus-within:border-accent-strong/50 focus-within:shadow-[0_0_0_4px_rgb(47 90 67 / 0.08)]">
          <div class="flex items-center gap-2.5">
            <div
              class="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand text-surface shadow-sm sm:flex">
              <Users :size="15" />
            </div>

            <div class="min-w-0 flex-1">
              <p class="mb-0.5 hidden sm:block text-[9px] font-bold uppercase tracking-[0.18em] text-brand/50">
                {{ t('topbar.currentFamily') }}
              </p>
              <button type="button"
                class="flex w-full items-center justify-between gap-2 bg-transparent text-left outline-none"
                @click="toggleFamilyDropdown">
                <span class="truncate text-sm font-semibold text-ink">
                  {{ selectedFamily?.familyName || t('topbar.selectFamily') }}
                </span>
                <ChevronDown class="shrink-0 text-accent-strong/50 transition-transform duration-200"
                  :class="{ 'rotate-180': isFamilyDropdownOpen }" :size="15" />
              </button>
            </div>
          </div>
        </div>

        <div
          class="absolute top-[calc(100%+8px)] left-0 right-0 max-sm:right-auto max-sm:w-64 max-h-[60dvh] overflow-y-auto z-60 origin-top overflow-hidden rounded-2xl border border-slate-100 bg-white p-2 shadow-2xl transition-all duration-200"
          :class="isFamilyDropdownOpen
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-2 opacity-0'">
          <div class="mb-2 px-2 pt-1">
            <p class="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">
              {{ t('topbar.familyList') }}
            </p>
          </div>

          <button v-for="family in safeFamilies" :key="family.familyId" type="button"
            class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-50"
            :class="family.familyId === familyStore.currentFamilyId
              ? 'bg-slate-50 text-brand'
              : 'text-slate-600'" @click="selectFamily(family.familyId)">
            <div class="h-2.5 w-2.5 rounded-full"
              :class="family.familyId === familyStore.currentFamilyId ? 'bg-brand' : 'bg-slate-300'"></div>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold">
                {{ family.familyName + (family.slug ? ` (${family.slug})` : '') }}
              </p>
            </div>
          </button>

          <p v-if="!safeFamilies.length" class="px-3 py-3 text-sm text-slate-400">
            {{ t('topbar.noFamiliesToChooseFrom') }}
          </p>
        </div>
      </div>
    </div>

    <div class="relative z-10 flex shrink-0 items-center gap-1 md:gap-6">

      <!-- Quick Tools -->
      <div class="flex items-center gap-1 md:gap-2">
        <LanguageSwitcher />
        <NotificationDropdown />
      </div>

      <!-- Separator -->
      <div class="mx-1 hidden h-8 w-px bg-accent/20 sm:block"></div>

      <!-- User Profile -->
      <div ref="profileMenuRef" class="relative">
        <button type="button" @click="toggleProfileMenu"
          class="flex items-center gap-1 sm:gap-2 pl-1 cursor-pointer group relative rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-line/40">
          <div class="relative">
            <div
              class="w-10 h-10 rounded-xl bg-accent-line overflow-hidden ring-2 ring-accent-soft/60 shadow-md group-hover:ring-accent-line/60 transition-all">
              <img :src="currentUser.avatar" alt="User Avatar" class="w-full h-full object-cover" />
            </div>
            <div
              class="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-surface rounded-full">
            </div>
          </div>

          <ChevronDown :size="14" class="hidden sm:block text-accent-strong/50 group-hover:text-ink transition-all"
            :class="{ 'rotate-180': isProfileMenuOpen }" />
        </button>

        <div
          class="absolute top-full right-0 mt-3 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 p-2 transition-all duration-200 z-60"
          :class="isProfileMenuOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'">
          <!-- User info -->
          <div class="flex items-center gap-3 px-3 py-2.5 mb-1">
            <div class="w-9 h-9 rounded-lg bg-accent-line overflow-hidden ring-1 ring-accent-soft/60 shrink-0">
              <img :src="currentUser.avatar" alt="User Avatar" class="w-full h-full object-cover" />
            </div>
            <div class="min-w-0">
              <p class="text-sm font-bold text-slate-800 truncate">{{ currentUser.name }}</p>
              <p class="text-[11px] text-slate-400 truncate">{{ currentUser.roles.length ? currentUser.roles.join(', ') : t('common.administrator') }}</p>
            </div>
          </div>
          <div class="h-px bg-slate-100 my-1 mx-2"></div>
          <RouterLink to="/family/settings"
            class="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-50 rounded-xl text-sm text-slate-700 transition-colors"
            @click="closeProfileMenu">
            <Settings :size="16" class="text-slate-400" /> {{ t('topbar.familyTreeSettings') }}
          </RouterLink>
          <div class="h-px bg-slate-100 my-1 mx-2"></div>
          <AppButton :icon="LogOut" variant="danger-soft" size="sm" block @click="confirmLogout">
            {{ t('nav.logout') }}
          </AppButton>
        </div>

        <!--  confirn logout -->
        <ConfirmForm :show="isConfirmingLogout" variant="danger" :title="t('topbar.confirmSignOut')"
          :description="t('topbar.areYouSureYouWant')" :confirmText="t('nav.logout')"
          :cancelText="t('common.cancel')" :isLoading="isLoggingOut" @confirm="handleLogout" @close="isConfirmingLogout = false" />
      </div>
    </div>
  </header>
</template>

<style scoped>


/* === Background & Overlay === */
.topbar-vintage {
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-accent-line);
}

/* === Decorative Bottom Border === */</style>

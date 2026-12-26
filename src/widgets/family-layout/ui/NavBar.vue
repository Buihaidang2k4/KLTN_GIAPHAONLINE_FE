<script setup lang="ts">
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { computed, onBeforeUnmount, onMounted, ref, toRef } from "vue"
import { RouterLink, useRoute } from "vue-router"
import { useI18n } from "vue-i18n"
import { Newspaper, LayoutDashboard, TreePine, Image, Mail, PanelLeftClose, ChevronRight, CalendarDays, Medal, Columns3Cog, UserPen, ShieldCheck, History, BadgeDollarSign, Zap, Settings2, FileText, Hash, Users, Wallet, MapPin, X } from 'lucide-vue-next'

import { useMobileNav, useMobileNavAutoClose } from '@/shared/composables/common/useMobileNav'
import { useFamilyStore } from '@/entities/family/model/useFamilyStore'
import { useFamilyPermissions } from '@/entities/family/model/useFamilyPermissions'
import { useInvitationSentQuery } from '@/entities/family-member/api/useFamilyInvitation'

const route = useRoute()
const { t } = useI18n()
const open = ref(true)
const { isPhone, open: drawerOpen } = useMobileNav()
useMobileNavAutoClose()
/** Trong ngăn kéo trên điện thoại luôn hiện đủ chữ. */
const expanded = computed(() => isPhone.value || open.value)
const userCollapsed = ref(false)
const collapseBreakpoint = 1024

const familyStore = useFamilyStore()
const familyId = computed(() => familyStore.currentFamilyId)
const {
  isLoading: permissionsLoading,
  canManageEvent,
  canViewEvent,
  canManageAlbum,
  canViewAlbum,
  canManageAchievement,
  canViewAchievement,
  canManageCeremony,
  canViewCeremony,
  canManageMember,
  canManageSubscription,
  canViewSubscription,
  canManagePost,
  canViewPost,
} = useFamilyPermissions(familyId)

const invitationParams = ref({ page: 0, size: 1, sort: 'createdAt,desc' })
const { data: invitationData } = useInvitationSentQuery(toRef(invitationParams))
const invitationBadge = computed(() => {
  const total = invitationData.value?.data?.totalElements ?? 0
  return total > 0 ? total : undefined
})

const allow = (manage: { value: boolean }, view?: { value: boolean }) => {
  if (permissionsLoading.value || !familyId.value) return true
  return manage.value || (view?.value ?? false)
}

type MenuItem = {
  nameKey: string
  path: string
  icon: any
  badge?: string | number
  visible?: boolean
}

type MenuGroup = {
  titleKey: string
  items: MenuItem[]
}

const menuGroups = computed<MenuGroup[]>(() => {
  const groups: MenuGroup[] = [
    {
      titleKey: "family.navGroups.overview",
      items: [
        { nameKey: "family.nav.overview", path: "/family/dashboard", icon: LayoutDashboard, visible: true },
      ],
    },
    {
      titleKey: "family.navGroups.content",
      items: [
        { nameKey: "family.nav.treeList", path: "/family/trees", icon: TreePine, visible: true },
        { nameKey: "family.nav.kinship", path: "/family/kinship", icon: Users, visible: true },
        { nameKey: "family.nav.graves", path: "/family/graves", icon: MapPin, visible: true },
        { nameKey: "family.nav.fund", path: "/family/fund", icon: Wallet, visible: true },
        { nameKey: "family.nav.events", path: "/family/events", icon: CalendarDays, visible: allow(canManageEvent, canViewEvent) },
        { nameKey: "family.nav.albums", path: "/family/albums", icon: Image, visible: allow(canManageAlbum, canViewAlbum) },
        { nameKey: "family.nav.news", path: "/family/news", icon: Newspaper, visible: allow(canManagePost, canViewPost) },
        { nameKey: "family.nav.posts", path: "/family/posts", icon: FileText, visible: allow(canManagePost) },
        { nameKey: "family.nav.postCategories", path: "/family/post-categories", icon: Hash, visible: allow(canManagePost) },
        { nameKey: "family.nav.achievements", path: "/family/achievements", icon: Medal, visible: allow(canManageAchievement, canViewAchievement) },
        { nameKey: "family.nav.customs", path: "/family/customs", icon: Columns3Cog, visible: allow(canManageCeremony, canViewCeremony) },
      ],
    },
    {
      titleKey: "family.navGroups.management",
      items: [
        {
          nameKey: "family.nav.invitations",
          path: "/family/invitations",
          icon: Mail,
          badge: invitationBadge.value,
          visible: allow(canManageMember),
        },
        { nameKey: "family.nav.members", path: "/family/members", icon: ShieldCheck, visible: allow(canManageMember) },
        {
          nameKey: "family.nav.services",
          path: "/family/plans",
          icon: Zap,
          visible: allow(canManageSubscription, canViewSubscription),
        },
        {
          nameKey: "family.nav.paymentHistory",
          path: "/family/payments",
          icon: BadgeDollarSign,
          visible: allow(canManageSubscription, canViewSubscription),
        },
      ],
    },
    {
      titleKey: "family.navGroups.account",
      items: [
        { nameKey: "family.nav.account", path: "/family/account", icon: UserPen, visible: true },
        { nameKey: "family.nav.audit", path: "/family/activity", icon: History, visible: true },
        { nameKey: "family.nav.feedback", path: "/family/feedback", icon: Settings2, visible: true },
      ],
    },
  ]

  return groups
    .map((g) => ({ ...g, items: g.items.filter((i) => i.visible !== false) }))
    .filter((g) => g.items.length > 0)
})

const isActive = (path: string) =>
  route.path === path || route.path.startsWith(path + "/")

const syncNavbarByScreen = () => {
  const shouldCollapse = window.innerWidth < collapseBreakpoint

  if (shouldCollapse) {
    open.value = false
    return
  }

  if (!userCollapsed.value) {
    open.value = true
  }
}

const collapseNavbar = () => {
  userCollapsed.value = true
  open.value = false
}

const expandNavbar = () => {
  userCollapsed.value = false
  open.value = true
}

onMounted(() => {
  syncNavbarByScreen()
  window.addEventListener("resize", syncNavbarByScreen)
})

onBeforeUnmount(() => {
  window.removeEventListener("resize", syncNavbarByScreen)
})
</script>
<template>
  <div v-if="isPhone && drawerOpen" class="fixed inset-0 z-40 bg-slate-900/50" aria-hidden="true" @click="drawerOpen = false"></div>
  <aside :class="isPhone
      ? ['fixed inset-y-0 left-0 z-50 w-68 max-w-[85vw]', drawerOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full invisible']
      : ['relative sticky top-0 shrink-0', expanded ? 'w-68' : 'w-16 lg:w-21']"
    class="navbar-vintage h-dvh flex flex-col transition-all duration-300 ease-out overflow-hidden">

    <!-- Header -->
    <div class="relative z-10 h-19 px-4 flex items-center navbar-header-border">
      <div class="flex items-center w-full" :class="expanded ? 'justify-between' : 'justify-center'">
        <RouterLink to="/family/dashboard" class="flex items-center gap-3 min-w-0 group">
          <div
            class="w-10 h-10 rounded-full border-2 border-accent-line bg-brand font-serif text-surface flex items-center justify-center font-black">
            GP
          </div>

          <Transition name="nav-fade">
            <div v-if="expanded" class="min-w-0">
              <h1 class="text-[17px] font-bold leading-none text-ink">
                GiaPha<span class="text-brand">Online</span>
              </h1>
              <p class="text-[10px] mt-1 font-semibold uppercase tracking-[0.18em] text-ink-muted">
                {{ t('nav.dashboard') }}
              </p>
            </div>
          </Transition>
        </RouterLink>

        <AppIconButton :icon="PanelLeftClose" :label="t('navBar.collapseMenu')" size="sm" v-if="expanded && !isPhone" @click="collapseNavbar" />
        <AppIconButton :icon="X" :label="t('common.close')" size="sm" v-if="isPhone" @click="drawerOpen = false" />
      </div>

      <AppIconButton
          :icon="ChevronRight"
          :label="t('navBar.expandMenu')"
          size="sm"
          class="absolute right-0 top-1/2 z-10 -translate-y-1/2 !size-6"
          v-if="!expanded"
          @click="expandNavbar" />
    </div>

    <div class="app-meander relative z-10 mx-3 shrink-0 opacity-40"></div>

    <!-- Menu -->
    <div class="relative z-10 flex-1 overflow-y-auto nav-scroll px-3 py-5 space-y-5">
      <div v-for="(group, gIdx) in menuGroups" :key="group.titleKey" class="space-y-2">
        <!-- Group divider ornament (not on first group) -->
        <div v-if="gIdx > 0 && expanded" class="navbar-group-divider">
          <span class="navbar-divider-line"></span>
          <span class="navbar-divider-diamond">◆</span>
          <span class="navbar-divider-line"></span>
        </div>

        <Transition name="nav-fade">
          <p v-if="expanded" class="px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-accent-strong">
            {{ t(group.titleKey) }}
          </p>
        </Transition>

        <nav class="space-y-1.5">
          <RouterLink v-for="m in group.items" :key="m.path" :to="m.path" :class="[
            'group relative flex items-center rounded-lg transition-all duration-200',
            expanded ? 'px-3 py-2.5 gap-3' : 'px-0 py-2 justify-center lg:py-2.5',
            isActive(m.path)
              ? 'navbar-item-active'
              : 'navbar-item-default'
          ]">
            <div v-if="isActive(m.path)"
              class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-brand" />

            <div :class="[
              'shrink-0 rounded-xl flex items-center justify-center transition',
              expanded ? 'w-10 h-10' : 'w-9 h-9 lg:w-10 lg:h-10',
              isActive(m.path)
                ? 'bg-brand text-surface'
                : 'text-brand border border-accent-line/60 group-hover:border-accent'
            ]">
              <component :is="m.icon" :size="18" :stroke-width="isActive(m.path) ? 2.4 : 2" />
            </div>

            <Transition name="nav-fade">
              <div v-if="expanded" class="min-w-0 flex-1 flex items-center justify-between gap-2">
                <span class="truncate text-sm font-semibold tracking-tight">
                  {{ t(m.nameKey) }}
                </span>

                <span v-if="m.badge"
                  class="min-w-5 h-5 px-1.5 rounded-full bg-brand/15 text-brand text-[10px] font-bold flex items-center justify-center">
                  {{ m.badge }}
                </span>
              </div>
            </Transition>

            <div v-if="!expanded"
              class="pointer-events-none absolute left-18 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all whitespace-nowrap rounded-lg bg-ink text-surface text-[11px] font-semibold px-3 py-1.5 shadow-lg z-50">
              {{ t(m.nameKey) }}
            </div>
          </RouterLink>
        </nav>
      </div>
    </div>

    <!-- Decorative bottom ornament -->
    <div class="navbar-ornament-bottom relative z-10"></div>
  </aside>
</template>
<style scoped>
/* Menu nền giấy sáng, mép phải viền đồng kép */
.navbar-vintage {
  background: linear-gradient(180deg, #faf6ea 0%, #f6f0df 100%);
  border-right: 3px double var(--color-accent-line);
}

.navbar-header-border {
  border-bottom: 1px solid var(--color-line);
}

.navbar-group-divider {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 2px 12px 8px;
}

.navbar-divider-line {
  flex: 1;
  height: 1px;
  background: var(--color-line);
}

.navbar-divider-diamond {
  font-size: 7px;
  line-height: 1;
  color: var(--color-accent);
}

.navbar-item-active {
  background: var(--color-brand-soft);
  color: var(--color-brand-hover);
  box-shadow: inset 0 0 0 1px rgb(47 102 96 / 0.2);
}

.navbar-item-default {
  color: var(--color-ink);
}

.navbar-item-default:hover {
  background: var(--color-accent-soft);
  color: var(--color-ink);
}

.navbar-ornament-bottom {
  height: 16px;
  flex-shrink: 0;
  margin: 0 12px 8px;
  background: url("@/assets/patterns/hoi-van.svg") repeat-x center;
  opacity: 0.4;
}

/* === Transitions === */
.nav-fade-enter-active,
.nav-fade-leave-active {
  transition: all 0.22s ease;
}

.nav-fade-enter-from,
.nav-fade-leave-to {
  opacity: 0;
  transform: translateX(-8px);
}

/* === Custom Scrollbar === */
.nav-scroll::-webkit-scrollbar {
  width: 6px;
}

.nav-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.nav-scroll::-webkit-scrollbar-thumb {
  background: rgb(173 146 98 / 0.25);
  border-radius: 999px;
}

.nav-scroll:hover::-webkit-scrollbar-thumb {
  background: rgb(173 146 98 / 0.45);
}
</style>

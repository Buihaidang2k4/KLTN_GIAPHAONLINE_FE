<script setup lang="ts">
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { RouterLink, useRoute } from 'vue-router'
import { LayoutDashboard, Users, Receipt, FileText, FolderOpen, Package, ChevronLeft, ShieldCheck, Key, MessageSquare, X } from 'lucide-vue-next'
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useMobileNav, useMobileNavAutoClose } from '@/shared/composables/common/useMobileNav'
import logo from '@/assets/images/Logo_GiaPha.png'

const route = useRoute()
const { t } = useI18n()
const collapsed = ref(false)
const { isPhone, open: drawerOpen } = useMobileNav()
useMobileNavAutoClose()
/** Trong ngăn kéo trên điện thoại luôn hiện đủ chữ. */
const isCollapsed = computed(() => !isPhone.value && collapsed.value)

/** Màn hình hẹp chỉ để lại cột icon, giống thanh bên khu vực gia đình. */
const narrowScreen = window.matchMedia('(max-width: 1023px)')
const syncWithScreen = () => { collapsed.value = narrowScreen.matches }
onMounted(() => {
    syncWithScreen()
    narrowScreen.addEventListener('change', syncWithScreen)
})
onBeforeUnmount(() => narrowScreen.removeEventListener('change', syncWithScreen))

const menuGroups = computed(() => [
    {
        labelKey: 'system.navGroups.dashboard',
        items: [
            { icon: LayoutDashboard, labelKey: 'system.nav.stats', to: '/system' },
        ]
    },
    {
        labelKey: 'system.navGroups.access',
        items: [
            { icon: Users, labelKey: 'system.nav.accounts', to: '/system/accounts' },
            { icon: ShieldCheck, labelKey: 'system.nav.roles', to: '/system/roles' },
            { icon: Key, labelKey: 'system.nav.permissions', to: '/system/permissions' },
        ]
    },
    {
        labelKey: 'system.navGroups.business',
        items: [
            { icon: Package, labelKey: 'system.nav.subscriptions', to: '/system/subscriptions' },
            { icon: Receipt, labelKey: 'system.nav.transactions', to: '/system/transactions' },
        ]
    },
    {
        labelKey: 'system.navGroups.content',
        items: [
            { icon: FolderOpen, labelKey: 'system.nav.categories', to: '/system/categories' },
            { icon: FileText, labelKey: 'system.nav.posts', to: '/system/articles' },
        ]
    },
    {
        labelKey: 'system.navGroups.feedback',
        items: [
            { icon: MessageSquare, labelKey: 'system.nav.feedbacks', to: '/system/feedbacks' },
        ]
    },
]);

const isActive = (path: string) => {
    if (path === '/system') return route.path === '/system'
    return route.path.startsWith(path)
}

const classIsCollapsed = computed(() => {
    if (isPhone.value) {
        return ['fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw]', drawerOpen.value ? 'translate-x-0 shadow-2xl' : '-translate-x-full invisible']
    }
    return ['relative shrink-0', isCollapsed.value ? 'w-16 lg:w-22' : 'w-72']
})

</script>

<template>
    <div v-if="isPhone && drawerOpen" class="fixed inset-0 z-40 bg-slate-900/50" aria-hidden="true" @click="drawerOpen = false"></div>
    <aside :class="[
        'flex flex-col transition-all duration-300 ease-in-out',
        classIsCollapsed
    ]"
        class="h-dvh border-r border-white/10 bg-brand-hover text-white/80">

        <!-- Toggle button -->
        <AppIconButton v-if="isPhone" :icon="X" :label="t('common.close')" size="sm" variant="inverse"
            class="absolute right-2 top-2 z-50" @click="drawerOpen = false" />
        <AppIconButton
            v-else
            :icon="ChevronLeft"
            :label="t('sidebar.collapseOrExpandMenu')"
            size="sm"
            class="absolute -right-3 top-20 z-50 border border-line bg-white shadow-sm"
            @click="collapsed = !collapsed" />

        <!-- Logo -->
        <div class="border-b border-white/10 py-6" :class="isCollapsed ? 'px-3' : 'px-5'">
            <RouterLink to="/system" class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl overflow-hidden shadow-lg flex-shrink-0">
                    <img :src="logo" alt="Logo" class="w-full h-full object-cover" />
                </div>
                <transition name="fade">
                    <div v-if="!isCollapsed" class="overflow-hidden">
                        <h1 class="text-lg font-bold text-white tracking-tight leading-tight">
                            GiaPha<span class="text-accent">Online</span>
                        </h1>
                        <p class="text-[10px] text-white/60 font-medium uppercase tracking-widest">{{ t('nav.systemAdmin') }}
                        </p>
                    </div>
                </transition>
            </RouterLink>
        </div>

        <!-- Navigation -->
        <nav class="flex-1 py-6 overflow-y-auto sidebar-scroll">
            <div v-for="(group, gi) in menuGroups" :key="gi" class="mb-6">
                <!-- Group label -->
                <transition name="fade">
                    <p v-if="!isCollapsed"
                        class="text-[10px] uppercase tracking-[0.15em] font-semibold text-accent mb-3 px-6">
                        {{ t(group.labelKey) }}
                    </p>
                </transition>
                <div v-if="isCollapsed" class="w-8 h-px bg-white/15 mx-auto mb-3"></div>

                <!-- Menu items -->
                <div class="space-y-1" :class="isCollapsed ? 'px-2' : 'px-3'">
                    <RouterLink v-for="(item, ii) in group.items" :key="ii" :to="item.to" :aria-label="t(item.labelKey)" :title="isCollapsed ? t(item.labelKey) : undefined" :class="[
                        'group flex items-center gap-3 rounded-xl py-2.5 text-sm font-medium transition-all duration-200',
                        isCollapsed ? 'justify-center px-0' : 'px-3',
                        isActive(item.to)
                            ? 'bg-white/15 text-white '
                            : 'text-white/80 hover:bg-white/10 hover:text-white'
                    ]">
                        <div :class="[
                            'flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-200',
                            isActive(item.to)
                                ? 'bg-white/15 text-accent-soft'
                                : 'bg-white/5 text-white/60 group-hover:bg-white/15 group-hover:text-white'
                        ]">
                            <component :is="item.icon" :size="18" />
                        </div>
                        <transition name="fade">
                            <span v-if="!isCollapsed" class="truncate">{{ t(item.labelKey) }}</span>
                        </transition>

                        <!-- Active indicator -->
                        <div v-if="isActive(item.to) && !isCollapsed"
                            class="ml-auto w-1.5 h-1.5 rounded-full bg-accent ">
                        </div>
                    </RouterLink>
                </div>
            </div>
        </nav>

    </aside>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

/* Custom scrollbar */
.sidebar-scroll::-webkit-scrollbar {
    width: 4px;
}

.sidebar-scroll::-webkit-scrollbar-track {
    background: transparent;
}

.sidebar-scroll::-webkit-scrollbar-thumb {
    background: rgb(255 255 255 / 0.15);
    border-radius: 999px;
}

.sidebar-scroll::-webkit-scrollbar-thumb:hover {
    background: rgb(255 255 255 / 0.3);
}
</style>
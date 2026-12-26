<script setup lang="ts">
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { ref } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import { Menu, X } from 'lucide-vue-next'
import logo from '@/assets/images/Logo_GiaPha.png'
import { LanguageSwitcher } from '@/shared/ui'
import { t } from '@/shared/i18n'

const router = useRouter()
const route = useRoute()
const mobileMenuOpen = ref(false)

const scrollToSection = (sectionId: string) => {
    mobileMenuOpen.value = false
    if (route.path === '/') {
        const el = document.getElementById(sectionId)
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' })
        }
    } else {
        router.push('/').then(() => {
            setTimeout(() => {
                const el = document.getElementById(sectionId)
                if (el) {
                    el.scrollIntoView({ behavior: 'smooth' })
                }
            }, 300)
        })
    }
}

const closeMobileMenu = () => {
    mobileMenuOpen.value = false
}
</script>

<template>
    <nav class="sticky top-0 z-50 bg-amber-100/80 backdrop-blur-md border-b border-amber-300/40 px-4 sm:px-6 lg:px-8 py-3">
        <div class="max-w-7xl mx-auto flex items-center justify-between">
            <!-- Logo -->
            <RouterLink to="/" class="flex items-center shrink-0 gap-2 sm:gap-3" @click="closeMobileMenu">
                <img :src="logo" alt="Logo"
                    class="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border border-amber-300 shadow-sm" />
                <span class="text-xl sm:text-2xl font-semibold tracking-tight text-amber-900">
                    <span class="text-amber-800">GiaPha</span>
                    <span class="text-amber-600">Online</span>
                </span>
            </RouterLink>

            <!-- Desktop Menu -->
            <ul class="hidden items-center gap-4 whitespace-nowrap text-sm font-medium text-ink lg:flex xl:gap-6 xl:text-base">
                <li>
                    <RouterLink to="/" class="hover:text-amber-700 transition-colors">
                        {{ t('nav.home') }}
                    </RouterLink>
                </li>
                <li>
                    <RouterLink to="/articles" class="hover:text-amber-700 transition-colors">
                        {{ t('nav.posts') }}
                    </RouterLink>
                </li>
                <li>
                    <a href="#price" @click.prevent="scrollToSection('price')"
                        class="hover:text-amber-700 transition-colors cursor-pointer">
                        {{ t('nav.pricing') }}
                    </a>
                </li>
                <li>
                    <a href="#feature" @click.prevent="scrollToSection('feature')"
                        class="hover:text-amber-700 transition-colors cursor-pointer">
                        {{ t('nav.features') }}
                    </a>
                </li>
                <li>
                    <a href="#cta" @click.prevent="scrollToSection('cta')"
                        class="hover:text-amber-700 transition-colors cursor-pointer">
                        {{ t('nav.contact') }}
                    </a>
                </li>
                <li><LanguageSwitcher /></li>
                <div class="h-6 w-px bg-amber-400/40"></div>
                <li>
                    <RouterLink to="/login" class="hover:text-amber-700 transition-colors">
                        {{ t('nav.login') }}
                    </RouterLink>
                </li>
                <li>
                    <RouterLink to="/register" class="rounded-xl bg-brand px-4 py-2 text-white shadow-sm transition-colors duration-200 hover:bg-brand-hover">
                        {{ t('nav.register') }}
                    </RouterLink>
                </li>
            </ul>

            <!-- Mobile toggle -->
            <AppIconButton
                :icon="mobileMenuOpen ? X : Menu"
                :label="t('landingHeader.openMenu')"
                class="lg:hidden"
                :aria-expanded="mobileMenuOpen"
                @click="mobileMenuOpen = !mobileMenuOpen" />
        </div>

        <!-- Mobile Menu -->
        <Transition enter-active-class="transition duration-200 ease-out" enter-from-class="opacity-0 -translate-y-2"
            enter-to-class="opacity-100 translate-y-0" leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 -translate-y-2">
            <div v-if="mobileMenuOpen" class="lg:hidden mt-3 pb-2 border-t border-amber-300/40 pt-3">
                <ul class="flex flex-col gap-1 text-amber-900 font-medium">
                    <li>
                        <RouterLink to="/" class="block px-3 py-2.5 rounded-lg hover:bg-amber-200/50 transition-colors"
                            @click="closeMobileMenu">
                            {{ t('nav.home') }}
                        </RouterLink>
                    </li>
                    <li>
                        <RouterLink to="/articles" class="block px-3 py-2.5 rounded-lg hover:bg-amber-200/50 transition-colors"
                            @click="closeMobileMenu">
                            {{ t('nav.posts') }}
                        </RouterLink>
                    </li>
                    <li>
                        <a href="#price" @click.prevent="scrollToSection('price')"
                            class="block px-3 py-2.5 rounded-lg hover:bg-amber-200/50 transition-colors cursor-pointer">
                            {{ t('nav.pricing') }}
                        </a>
                    </li>
                    <li>
                        <a href="#feature" @click.prevent="scrollToSection('feature')"
                            class="block px-3 py-2.5 rounded-lg hover:bg-amber-200/50 transition-colors cursor-pointer">
                            {{ t('nav.features') }}
                        </a>
                    </li>
                    <li>
                        <a href="#cta" @click.prevent="scrollToSection('cta')"
                            class="block px-3 py-2.5 rounded-lg hover:bg-amber-200/50 transition-colors cursor-pointer">
                            {{ t('nav.contact') }}
                        </a>
                    </li>
                    <li class="px-3 py-2"><LanguageSwitcher /></li>
                    <li class="border-t border-amber-300/40 mt-2 pt-2">
                        <RouterLink to="/login"
                            class="block px-3 py-2.5 rounded-lg hover:bg-amber-200/50 transition-colors"
                            @click="closeMobileMenu">
                            {{ t('nav.login') }}
                        </RouterLink>
                    </li>
                    <li>
                        <RouterLink to="/register"
                            class="block mx-3 mt-1 text-center rounded-xl bg-brand px-5 py-2.5 text-white shadow-sm transition-colors duration-200 hover:bg-brand-hover"
                            @click="closeMobileMenu">
                            {{ t('nav.register') }}
                        </RouterLink>
                    </li>
                </ul>
            </div>
        </Transition>
    </nav>
</template>

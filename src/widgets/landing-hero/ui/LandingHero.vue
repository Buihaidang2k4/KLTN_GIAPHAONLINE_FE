<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
// hình ảnh demo sau thêm dữ liệu có thể chỉnh sửa từ admin 
import { t } from '@/shared/i18n'

const anhOngNoi = 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=500';
const anhGiaDinh = 'https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=500';
const anhAnhEm = 'https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?q=80&w=500';
</script>

<template>
    <section class="relative overflow-hidden py-16 lg:py-24 border-b border-sepia-dark/20">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:flex lg:items-center lg:gap-12">

            <div class="max-w-2xl lg:flex-1">
                <div
                    class="mb-6 inline-flex items-center gap-2 rounded-full bg-amber-200/50 px-4 py-1 text-sm font-medium text-amber-900 border border-amber-300">
                    <span class="animate-pulse text-red-500">❤️</span>
                    {{ t('landing.hero.badge') }}
                </div>

                <h1 class="text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight mb-6 text-ink-muted">
                    {{ t('landing.hero.title') }} <br />
                    <span class="text-accent italic text-4xl sm:text-5xl lg:text-7xl">{{ t('landing.hero.titleHighlight') }}</span>
                </h1>

                <p class="text-lg text-ink/80 mb-10 max-w-lg leading-relaxed">
                    {{ t('landing.hero.subtitle') }} 🌿
                </p>

                <div class="flex flex-col sm:flex-row gap-4">
                    <RouterLink to="/register"
                        class="flex items-center justify-center gap-2 rounded-xl bg-brand px-8 py-4 text-lg font-bold text-white shadow-lg transition-colors duration-200 hover:bg-brand-hover">
                        {{ t('landing.hero.cta') }}
                        <ArrowRight class="size-5" aria-hidden="true" />
                    </RouterLink>
                </div>
            </div>

            <div class="mt-12 lg:mt-0 lg:flex-1 relative hidden md:flex justify-center">
                <div class="relative w-full max-w-md h-[400px] lg:h-[500px]">

                    <div
                        class="absolute top-0 left-0 z-10 -rotate-12 hover:rotate-0 hover:z-50 transition-all duration-500 cursor-pointer group">
                        <div class="bg-white p-3 pb-12 shadow-2xl border border-gray-100 rounded-sm">
                            <div class="overflow-hidden">
                                <img :src="anhOngNoi"
                                    class="h-48 w-48 object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                            </div>
                            <p class="mt-4 text-center text-xl text-sepia-dark">{{ t('landingHero.memoriesOf1952') }}</p>
                        </div>
                    </div>

                    <div
                        class="absolute top-12 right-0 z-20 rotate-6 hover:rotate-0 hover:z-50 transition-all duration-500 cursor-pointer group">
                        <div class="bg-white p-3 pb-14 shadow-2xl border border-gray-100 rounded-sm relative">
                            <img :src="anhGiaDinh"
                                class="h-56 w-56 object-cover sepia group-hover:sepia-0 transition-all duration-700" />
                            <p class="mt-4 text-center text-xl text-sepia-dark">{{ t('landingHero.reunionDay') }}</p>
                            <span class="absolute -top-4 -right-4 text-3xl animate-bounce">💖</span>
                            <span
                                class="absolute top-1/2 -left-4 text-xl opacity-0 group-hover:opacity-100 transition-opacity">💝</span>
                        </div>
                    </div>

                    <div
                        class="absolute bottom-4 left-10 z-30 rotate-3 hover:rotate-0 hover:z-50 transition-all duration-500 cursor-pointer group">
                        <div class="bg-white p-3 pb-10 shadow-2xl border border-gray-100 rounded-sm">
                            <img :src="anhAnhEm"
                                class="h-40 w-60 object-cover brightness-90 group-hover:brightness-110 transition-all" />
                            <p class="mt-3 text-center text-lg">{{ t('landingHero.siblingsUnderOneRoof') }}</p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    </section>
</template>


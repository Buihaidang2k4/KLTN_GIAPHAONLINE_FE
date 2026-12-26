<script setup lang="ts">
import { t } from '@/shared/i18n'

const imageUrl =
    "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80";
</script>

<template>
    <section id="about" class="py-16 md:py-24 bg-amber-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6">
            <div class="grid md:grid-cols-2 gap-12 items-center">

                <!-- LEFT CONTENT -->
                <div>
                    <div class="w-16 h-1 bg-amber-500 mb-6"></div>

                    <h2 class="text-3xl sm:text-4xl md:text-5xl font-bold text-amber-900 mb-6">
                        {{ t('landingAbout.connectingThePast') }} <br />
                        {{ t('landingAbout.withTheFuture') }}
                    </h2>

                    <p class="text-xl text-amber-800 mb-6 leading-relaxed">
                        {{ t('landingAbout.inVietnameseCultureAGenealogy') }}
                    </p>

                    <p class="text-lg text-amber-700 mb-8 leading-relaxed">
                        {{ t('landingAbout.giaPhaVietHelpsYou') }}
                    </p>

                    <!-- FEATURES LIST -->
                    <div class="space-y-4">

                        <div class="flex items-start gap-4">
                            <div class="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center mt-1">
                                <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3"
                                        d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div>
                                <h3 class="font-bold text-amber-900 text-lg mb-1">
                                    {{ t('landingAbout.easyToUse') }}
                                </h3>
                                <p class="text-amber-700">
                                    {{ t('landingAbout.aSimpleInterfaceSuitedTo') }}
                                </p>
                            </div>
                        </div>

                        <div class="flex items-start gap-4">
                            <div class="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center mt-1">
                                <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3"
                                        d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div>
                                <h3 class="font-bold text-amber-900 text-lg mb-1">
                                    {{ t('landingAbout.storedForGood') }}
                                </h3>
                                <p class="text-amber-700">
                                    {{ t('landingAbout.dataIsBackedUpAutomatically') }}
                                </p>
                            </div>
                        </div>

                        <div class="flex items-start gap-4">
                            <div class="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center mt-1">
                                <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3"
                                        d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div>
                                <h3 class="font-bold text-amber-900 text-lg mb-1">
                                    {{ t('landingAbout.realTimeCollaboration') }}
                                </h3>
                                <p class="text-amber-700">
                                    {{ t('landingAbout.manyMembersBuildTheFamily') }}
                                </p>
                            </div>
                        </div>

                    </div>
                </div>

                <!-- RIGHT IMAGE -->
                <div class="relative">
                    <div class="absolute inset-0 bg-amber-200 rounded-lg rotate-3"></div>

                    <div class="relative bg-white rounded-lg p-6 md:p-8 border-4 border-amber-300 shadow-xl">
                        <img :src="imageUrl" :alt="t('landingAbout.aTraditionalVietnameseFamily')"
                            class="w-full h-64 md:h-96 object-cover rounded-lg mb-6" />

                        <div class="bg-amber-600 text-white p-6 rounded-lg">
                            <p class="text-lg italic leading-relaxed">
                                {{ t('landingAbout.whenYouDrinkWaterRemember') }}
                            </p>
                            <p class="text-sm mt-2 text-amber-100">
                                {{ t('landingAbout.vietnameseProverb') }}
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </section>
</template>
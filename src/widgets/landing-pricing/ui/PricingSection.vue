<script setup lang="ts">

import PricingCard from './PricingCard.vue'
import { t } from '@/shared/i18n'

interface Plan {
    id: string
    name: string
    price: number
    description: string
    features: string[]
    highlighted?: boolean
    buttonText: string
}

defineProps<{
    plans: Plan[]
}>()

const emit = defineEmits<{
    (e: 'select', plan: Plan): void
}>()

</script>

<template>
    <section class="max-w-6xl mx-auto py-16 md:py-24 px-4 sm:px-6 overflow-x-hidden">

        <div class="text-center mb-16">
            <div class="w-14 h-[2px] bg-stone-600 mx-auto mb-6"></div>

            <h2 class="text-3xl sm:text-4xl md:text-5xl font-bold text-stone-800 tracking-tight">
                {{ t('nav.pricing') }}
            </h2>

            <p class="text-lg text-stone-500 mt-4 max-w-xl mx-auto leading-relaxed">
                {{ t('pricingSection.chooseThePlanThatFits') }}
            </p>
        </div>

        <div class="grid md:grid-cols-3 gap-8 items-stretch">
            <PricingCard v-for="plan in plans" :key="plan.id" :plan="plan" @select="emit('select', $event)" />
        </div>

    </section>
</template>
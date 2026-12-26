<script setup lang="ts">
import { ACTIVE } from '@/shared/types/active-flag'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import PricingSection from '@/widgets/landing-pricing/ui/PricingSection.vue'
import { useSubscriptionPlansQuery } from '@/entities/subscription/api/useSubscriptionPlan'
import { QueryState } from '@/shared/ui'
import { t } from '@/shared/i18n'

const router = useRouter()

const { data: plansData, isLoading, isError } = useSubscriptionPlansQuery({ isActive: ACTIVE })

const plans = computed(() => {
    const rawPlans = plansData.value?.data?.items ?? []
    return rawPlans.map((plan) => {
        // Tự tạo các tính năng dựa trên thông số gói dịch vụ
        const features = [
            t('pricing.upToMaxpersonMembers', { maxPerson: plan.maxPerson }),
            t('pricing.upToMaxadminAdministrators', { maxAdmin: plan.maxAdmin }),
            t('pricing.storageValue', { value: plan.maxStorageMb >= 1024 ? (plan.maxStorageMb / 1024).toFixed(0) + ' GB' : plan.maxStorageMb + ' MB' }),
            t('pricing.durationDurationmonthMonths', { durationMonth: plan.durationMonth })
        ]
        
        return {
            id: String(plan.subscriptionPlanId),
            name: plan.namePlan,
            price: plan.price,
            description: plan.description || t('pricing.aHighQualityNameplanService', { namePlan: plan.namePlan }),
            buttonText: plan.price === 0 ? t('pricing.startForFree') : t('auth.login.registerNow'),
            highlighted: plan.code.toUpperCase().includes('PREMIUM'),
            features: features
        }
    })
})

const handleSelect = () => {
    router.push('/login')
}
</script>

<template>
    <div class="bg-stone-50">
        <QueryState :loading="isLoading" :error="isError" :empty="plans.length === 0"
            :empty-title="t('pricing.noServicePlansYet')">
            <PricingSection :plans="plans" @select="handleSelect" />
        </QueryState>
    </div>
</template>
<script setup lang="ts">
import { ACTIVE } from '@/shared/types/active-flag'
import AppButton from '@/shared/ui/AppButton.vue'
import { computed } from 'vue';
import { ShieldCheck, Sparkles, ArrowRight, History, Scroll, Landmark } from 'lucide-vue-next'
import { type SubscriptionPlanRes } from '@/shared/types/family/subscription.types';
import PackageCard from '@/widgets/subscription-packages/ui/PackageCard.vue';
import { useSubscriptionPlansQuery } from '@/entities/subscription/api/useSubscriptionPlan';
import { useRouter } from 'vue-router';
import { useFamilyStore } from '@/entities/family/model/useFamilyStore';
import { useFamilySubscriptionByFamilyQuery } from '@/entities/subscription/api/useFamilySubscription';
import { useFamilyPermissions } from '@/entities/family/model/useFamilyPermissions';
import { t } from '@/shared/i18n'

const router = useRouter();
const familyStore = useFamilyStore();
const familyId = computed(() => familyStore.currentFamilyId);
const { canManageSubscription, withPermission } = useFamilyPermissions(familyId);


const { data: familySubData } = useFamilySubscriptionByFamilyQuery(familyId);
const { data: plansData } = useSubscriptionPlansQuery({ isActive: ACTIVE });

const safePlan = computed(() => plansData.value?.data?.items || []);
const safeFamilySub = computed(() => familySubData.value?.data || null);

const handleSelectPlan = withPermission(canManageSubscription, (plan: SubscriptionPlanRes) => {
    router.push({
        name: 'FamilyPaymentDetails',
        params: {
            planId: plan.subscriptionPlanId
        }
    })
})


const contactSales = () => {
    window.location.href = 'mailto:contact@giaphaonline.com'
}
</script>

<template>
    <div class="min-h-screen bg-surface text-slate-900 pb-24 overflow-x-hidden relative">

        <!-- Background Decorations (Subtle) -->
        <div class="absolute inset-0 pointer-events-none opacity-[0.01]">
            <div class="absolute top-20 left-10 rotate-12">
                <Landmark :size="400" />
            </div>
            <div class="absolute bottom-20 right-10 -rotate-12">
                <History :size="400" />
            </div>
        </div>

        <!-- Header Section (Compact) -->
        <header class="relative max-w-6xl mx-auto pt-20 pb-12 px-6 text-center">
            <div
                class="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 rounded-full border border-amber-200/50 mb-6 animate-in fade-in slide-in-from-top-4 duration-500">
                <Sparkles :size="12" class="text-amber-600" />
                <span class="text-[9px] font-black text-amber-700 uppercase tracking-widest">{{ t('familyService.serviceEcosystem') }}</span>
            </div>

            <h1 class="text-4xl md:text-5xl font-black tracking-tight leading-tight mb-5 uppercase">
                {{ t('nav.pricing') }} <span class="text-amber-600">{{ t('familyService.forFamilies') }}</span>
            </h1>

            <p class="max-w-xl mx-auto text-slate-500 text-xs md:text-sm font-bold leading-relaxed mb-10">
                {{ t('familyService.easyToStartAndFlexible') }}
            </p>

            <div
                class="flex flex-wrap items-center justify-center gap-6 text-[10px] font-black uppercase tracking-widest text-slate-400">
                <div class="flex items-center gap-2">
                    <ShieldCheck :size="16" class="text-emerald-500" /> {{ t('familyService.security') }}
                </div>
                <div class="flex items-center gap-2">
                    <Scroll :size="16" class="text-blue-500" /> {{ t('familyService.heritage') }}
                </div>
                <div class="flex items-center gap-2">
                    <History :size="16" class="text-amber-500" /> {{ t('familyService.legacy') }}
                </div>
            </div>
        </header>

        <!-- Plans Grid (Optimized for multiple items) -->
        <main class="relative max-w-6xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
            <PackageCard v-for="plan in safePlan" :key="plan.subscriptionPlanId" :plan="plan"
                :current-family-sub="safeFamilySub" @select="handleSelectPlan" />
        </main>

        <!-- Footer Promo (More compact) -->
        <section class="max-w-6xl mx-auto mt-20 px-6">
            <div class="bg-white border border-slate-200 p-8 rounded-3xl relative overflow-hidden group shadow-sm">
                <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div>
                        <h2 class="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tight">
                            {{ t('familyService.needATailoredSolution') }}
                        </h2>
                        <p class="text-slate-500 text-xs font-bold leading-relaxed max-w-md">
                            {{ t('familyService.weOfferCustomSecurityOptions') }}
                        </p>
                    </div>

                    <AppButton icon-end :icon="ArrowRight" @click="contactSales">
                        {{ t('familyService.contactUs') }}
                    </AppButton>
                </div>
            </div>
        </section>
    </div>
</template>

<style scoped>
/* Page-specific entrance animations */
main {
    animation: slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes slideUpFade {
    from {
        opacity: 0;
        transform: translateY(20px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>

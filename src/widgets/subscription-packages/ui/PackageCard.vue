<script setup lang="ts">
import AppButton from '@/shared/ui/AppButton.vue'
import { Users, Calendar, Sparkles, ShieldCheck, Crown, Landmark, Check, ArrowUpCircle, CircleCheck } from 'lucide-vue-next'
import { PlanName, type SubscriptionPlanRes } from '@/shared/types/family/subscription.types';
import type { FamilySubscriptionRes } from '@/shared/types/family/family-subscription.types';
import { formatMbToGb } from '@/shared/utils/format-byte';
import { computed } from 'vue';
import { t, localeTag } from '@/shared/i18n'

interface Props {
    plan: SubscriptionPlanRes;
    currentFamilySub?: FamilySubscriptionRes | null;
    isCurrentPlan?: boolean;
}

const props = defineProps<Props>();
const emit = defineEmits<{
    (e: 'select', plan: SubscriptionPlanRes): void
}>();

const isCurrentPlan = computed(() =>
    props.isCurrentPlan
    || String(props.currentFamilySub?.planCode ?? '') === String(props.plan.code)
);

const isFreePlan = computed(() => props.plan.code === PlanName.FREE);
const isDisabledPlan = computed(() => isCurrentPlan.value || isFreePlan.value);

/** Icon và màu sắc theo mã gói dịch vụ. */
const getPlanConfig = (name: any) => {
    switch (name) {
        case PlanName.FREE:
            return {
                icon: Calendar,
                color: 'text-emerald-600',
                bg: 'bg-emerald-50',
                border: 'border-emerald-100',
                accent: 'bg-emerald-600',
            };
        case PlanName.BASIC:
            return {
                icon: ShieldCheck,
                color: 'text-blue-600',
                bg: 'bg-blue-50',
                border: 'border-blue-100',
                accent: 'bg-blue-600',
            };
        case PlanName.PREMIUM:
            return {
                icon: Crown,
                color: 'text-amber-600',
                bg: 'bg-amber-50',
                border: 'border-amber-100',
                accent: 'bg-amber-600',
            };
        case PlanName.ENTERPRISE:
            return {
                icon: Landmark,
                color: 'text-purple-600',
                bg: 'bg-purple-50',
                border: 'border-purple-100',
                accent: 'bg-purple-600',
            };
        default:
            return {
                icon: Sparkles,
                color: 'text-slate-600',
                bg: 'bg-slate-50',
                border: 'border-slate-200',
                accent: 'bg-slate-600',
            };
    }
};

const config = getPlanConfig(props.plan.namePlan);

const formatPrice = (price: number) => {
    return new Intl.NumberFormat(localeTag()).format(price);
};

const handleSelect = () => {
    if (isDisabledPlan.value) {
        return;
    }

    emit('select', props.plan);
};
</script>

<template>
    <div class="group relative flex flex-col h-full bg-white rounded-2xl border transition-all duration-300 hover:shadow-xl hover:border-transparent"
        :class="[config.border, isCurrentPlan ? 'ring-2 ring-amber-500/20 shadow-lg' : 'shadow-sm']">

        <!-- Subtle Pattern -->
        <div class="absolute top-0 right-0 p-4 opacity-[0.03] text-slate-900 pointer-events-none">
            <component :is="config.icon" :size="80" />
        </div>

        <!-- Content -->
        <div class="relative p-6 flex flex-col h-full">
            <!-- Header -->
            <div class="mb-5 flex items-start justify-between">
                <div>
                    <div class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full mb-3"
                        :class="[config.bg, config.color]">
                        <component :is="config.icon" :size="10" />
                        <span class="text-[9px] font-black uppercase tracking-widest">{{ plan.namePlan }}</span>
                    </div>
                    <h3 class="text-xl font-black text-slate-900 tracking-tight leading-tight">
                        {{ plan.namePlan }}
                    </h3>
                </div>
                <div v-if="isCurrentPlan"
                    class="bg-amber-600 text-white text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-lg shadow-sm">
                    Hot
                </div>
            </div>

            <p class="text-slate-500 text-[11px] font-medium leading-relaxed mb-6 line-clamp-2">
                {{ plan.description }}
            </p>

            <!-- Price -->
            <div class="mb-6 flex items-baseline gap-1 pt-4 border-t border-slate-50">
                <span class="text-3xl font-black tracking-tighter text-slate-900">
                    {{ formatPrice(plan.price) }}
                </span>
                <span class="text-sm font-bold text-slate-400">{{ t('pricingCard.text') }}</span>
                <span class="ml-auto text-[10px] font-bold text-slate-400 uppercase tracking-widest">{{ t('packageCard.durationmonthMo', { durationMonth: plan.durationMonth }) }}</span>
            </div>

            <!-- Features (Compact) -->
            <div class="space-y-3 flex-grow mb-8">
                <div class="flex items-center gap-2.5">
                    <div class="w-5 h-5 rounded-full flex items-center justify-center shrink-0" :class="config.bg">
                        <Users :size="10" :class="config.color" />
                    </div>
                    <span class="text-[11px] font-bold text-slate-700 tracking-tight">{{ t('packageCard.maxadminAdministrators', { maxAdmin: plan.maxAdmin }) }}
                    </span>
                </div>
                <div class="flex items-center gap-2.5">
                    <div class="w-5 h-5 rounded-full flex items-center justify-center shrink-0" :class="config.bg">
                        <Check :size="10" :class="config.color" />
                    </div>
                    <span class="text-[11px] font-bold text-slate-700 tracking-tight">{{ t('packageCard.maxpersonMembersInTheFamily', { maxPerson: plan.maxPerson }) }}</span>
                </div>
                <div class="flex items-center gap-2.5">
                    <div class="w-5 h-5 rounded-full flex items-center justify-center shrink-0" :class="config.bg">
                        <Check :size="10" :class="config.color" />
                    </div>
                    <span
                        class="text-[11px] font-bold text-slate-700 tracking-tight">{{ t('packageCard.valueStorage', { value: formatMbToGb(plan.maxStorageMb) }) }}</span>
                </div>
                <div class="flex items-center gap-2.5">
                    <div class="w-5 h-5 rounded-full flex items-center justify-center shrink-0" :class="config.bg">
                        <Check :size="10" :class="config.color" />
                    </div>
                    <span class="text-[11px] font-bold text-slate-700 tracking-tight">{{ t('packageCard.lifetimeUpdates') }}</span>
                </div>
            </div>

            <!-- CTA -->
            <AppButton :variant="isDisabledPlan ? 'secondary' : 'primary'"
                :icon="isCurrentPlan || isFreePlan ? CircleCheck : ArrowUpCircle"
                size="lg"
                block
                @click="handleSelect"
                :disabled="isDisabledPlan">
                {{ isFreePlan ? t('packageCard.upgraded') : isCurrentPlan ? t('packageCard.inUse') : t('packageCard.upgradePlan') }}
            </AppButton>
        </div>
    </div>
</template>

<style scoped>
/* Minor refinements */
</style>

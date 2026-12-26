


<script setup lang="ts">
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppSwitch from '@/shared/ui/AppSwitch.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { ref } from 'vue'
import { Mail, Bell, ShieldCheck, ExternalLink, CheckCircle2, AlertCircle, Plus, Trash2, Lock, Settings } from 'lucide-vue-next'
import { t } from '@/shared/i18n'

const primaryEmail = ref('haidang.bui@example.com')
const secondaryEmail = ref('dangbui.personal@gmail.com')

const notifications = ref([
    { id: 'security', label: t('familySetting.securityAlerts'), description: t('familySetting.getNotifiedAboutUnusualSign'), enabled: true },
    { id: 'updates', label: t('familySetting.systemUpdates'), description: t('familySetting.newsAboutNewFeaturesAnd'), enabled: true },
    { id: 'billing', label: t('familySetting.invoicesPayments'), description: t('familySetting.receiptsAndRenewalReminders'), enabled: false },
    { id: 'marketing', label: t('familySetting.newsOffers'), description: t('familySetting.specialOffersForFamilyMembers'), enabled: false }
])

const toggleNotification = (index: number) => {
    const item = notifications.value[index]
    if (!item) return
    item.enabled = !item.enabled
}
</script>

<template>
    <div class="max-w-4xl mx-auto space-y-8 p-4 md:p-0">
        <!-- Header -->
        <PageHeader
            :title="t('familySetting.emailSettings')"
            :description="t('familySetting.manageYourContactAddressesAnd')"
            :icon="Settings"
        />

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            <!-- Left: Navigation/Info -->
            <div class="md:col-span-1 space-y-4">
                <nav class="space-y-1">
                    <span class="flex items-center gap-3 px-4 py-2.5 bg-slate-100 text-accent font-semibold rounded-lg">
                        <Mail :size="18" />
                        <span>{{ t('createAccount.emailAddress') }}</span>
                    </span>
                    <span class="flex items-center gap-3 px-4 py-2.5 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">
                        <Bell :size="18" />
                        <span>{{ t('notify.info') }}</span>
                    </span>
                    <span class="flex items-center gap-3 px-4 py-2.5 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">
                        <Lock :size="18" />
                        <span>{{ t('familyService.security') }}</span>
                    </span>
                </nav>

                <div class="bg-accent/5 p-4 rounded-xl border border-accent/10">
                    <div class="flex items-start gap-3">
                        <ShieldCheck class="text-accent shrink-0" :size="20" />
                        <div>
                            <h4 class="text-xs font-bold text-accent uppercase tracking-wider">{{ t('familySetting.securityTip') }}</h4>
                            <p class="text-xs text-slate-600 mt-1 leading-relaxed">
                                {{ t('familySetting.useADedicatedPersonalEmail') }}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right: Content -->
            <div class="md:col-span-2 space-y-8">

                <!-- Email Addresses Section -->
                <section class="space-y-4">
                    <div class="flex items-center justify-between">
                        <h3 class="font-semibold text-slate-800">{{ t('familySetting.emailList') }}</h3>
                        <AppButton :icon="Plus" variant="secondary" size="sm">
                            {{ t('familySetting.addNew') }}
                        </AppButton>
                    </div>

                    <div class="space-y-3">
                        <!-- Primary Email -->
                        <div
                            class="group p-4 bg-white border border-slate-200 rounded-xl hover:border-accent transition-all shadow-sm">
                            <div class="flex items-center justify-between">
                                <div class="flex items-center gap-3">
                                    <div
                                        class="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center text-green-600">
                                        <CheckCircle2 :size="20" />
                                    </div>
                                    <div class="min-w-0">
                                        <div class="flex items-center gap-2">
                                            <span class="min-w-0 break-all font-medium text-slate-800">{{ primaryEmail }}</span>
                                            <span
                                                class="text-[10px] px-2 py-0.5 bg-green-100 text-green-700 rounded-full font-bold uppercase">{{ t('familySetting.primary') }}</span>
                                        </div>
                                        <p class="text-xs text-slate-500">{{ t('familySetting.verifiedOn12102023') }}</p>
                                    </div>
                                </div>
                                <AppIconButton :icon="ExternalLink" :label="t('familySetting.openLink')" variant="brand" size="sm" />
                            </div>
                        </div>

                        <!-- Secondary Email -->
                        <div
                            class="group p-4 bg-white border border-slate-200 rounded-xl hover:border-accent transition-all shadow-sm">
                            <div class="flex items-center justify-between">
                                <div class="flex items-center gap-3">
                                    <div
                                        class="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-400">
                                        <Mail :size="20" />
                                    </div>
                                    <div class="min-w-0">
                                        <div class="flex items-center gap-2">
                                            <span class="min-w-0 break-all font-medium text-slate-800">{{ secondaryEmail }}</span>
                                        </div>
                                        <p class="text-xs text-slate-500">{{ t('familySetting.usedForAccountRecovery') }}</p>
                                    </div>
                                </div>
                                <div class="flex gap-1">
                                    <AppIconButton :icon="Trash2" :label="t('familySetting.delete')" variant="danger" size="sm" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- Preferences Section -->
                <section class="space-y-4">
                    <h3 class="font-semibold text-slate-800">{{ t('familySetting.notificationSettings') }}</h3>
                    <div
                        class="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 shadow-sm overflow-hidden">
                        <div v-for="(item, index) in notifications" :key="item.id"
                            class="p-4 flex items-center justify-between">
                            <div class="pr-8">
                                <p class="text-sm font-medium text-slate-800">{{ item.label }}</p>
                                <p class="text-xs text-slate-500 mt-0.5">{{ item.description }}</p>
                            </div>
                            <AppSwitch
                                :model-value="item.enabled"
                                :label="t('familySetting.toggleNotificationNoValue', { value: index + 1 })"
                                @update:model-value="toggleNotification(index)"
                            />
                        </div>
                    </div>
                </section>

                <!-- Warning Alert -->
                <div class="flex gap-3 p-4 bg-amber-50 rounded-xl border border-amber-100">
                    <AlertCircle class="text-amber-600 shrink-0" :size="20" />
                    <p class="text-xs text-amber-800 leading-relaxed">
                        <strong>{{ t('familyPaymentDetails.note') }}</strong> {{ t('familySetting.changingYourPrimaryEmailRequires') }}
                    </p>
                </div>

            </div>
        </div>
    </div>
</template>

<style scoped>
/* Đồng bộ font và spacing */
h1,
h3 {
    letter-spacing: -0.01em;
}
</style>
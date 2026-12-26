<script setup>
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import AppSwitch from '@/shared/ui/AppSwitch.vue'
import { ref, shallowRef, onBeforeUnmount, watch } from 'vue'
import '@wangeditor/editor/dist/css/style.css'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { i18nChangeLanguage } from '@wangeditor/editor'
import { 
    Bell, Sun, Moon, User, LogOut, Settings, 
    ChevronDown, ShieldCheck, Globe, Image as ImageIcon, 
    Share2, Lock, Save, RotateCcw, Info, Mail, Palette, 
    BarChart3, MapPin, Trash2, Plus, PlugZap
} from 'lucide-vue-next'
import { t } from '@/shared/i18n'

// Chuyển ngôn ngữ
i18nChangeLanguage('en')

const props = defineProps({
    modelValue: { type: String, default: '<p><br></p>' },
    readOnly: { type: Boolean, default: false },
    placeholder: { type: String, default: t('dashboardWebConfig.startWriting') },
})

const emit = defineEmits(['update:modelValue', 'change'])

// Editor State
const editorRef = shallowRef()
const valueHtml = ref(props.modelValue)

// UI State
const isDark = ref(false)
const debugMode = ref(false)
const notificationCount = ref(3)
const isProfileOpen = ref(false)
const activeTab = ref('general')

const user = ref({
    name: 'Admin',
    role: t('common.administrator'),
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix'
})

// Mock Data cho cấu hình mở rộng
const settings = ref({
    siteName: t('dashboardWebConfig.daiVietGenealogyOnline'),
    slogan: t('dashboardWebConfig.connectingRootsPreservingFamilyValues'),
    email: 'contact@giaphadaiviet.vn',
    phone: '0987.654.321',
    address: t('dashboardWebConfig.text123LangStreetDongDa'),
    facebook: 'https://facebook.com/giaphadaiviet',
    zalo: '0987.654.321',
    maintenanceMode: false,
    seoTitle: t('dashboardWebConfig.vietnamsNo1OnlineGenealogy'),
    seoDesc: t('dashboardWebConfig.aModernPlatformToStore'),
    primaryColor: '#d97706', // amber-600
    smtpHost: 'smtp.gmail.com',
    smtpUser: 'noreply@giaphadaiviet.vn',
    googleAnalytics: 'UA-12345678-1',
    googleMapsEmbed: '<iframe src="..."></iframe>',
    faviconUrl: '',
    logoUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=GP&backgroundColor=d97706'
})

const tabs = [
    { id: 'general', name: t('dashboardWebConfig.generalInformation'), icon: Globe },
    { id: 'visual', name: t('dashboardWebConfig.appearanceLogo'), icon: Palette },
    { id: 'contact', name: t('dashboardWebConfig.contactSocial'), icon: Share2 },
    { id: 'smtp', name: t('familySetting.emailSettings'), icon: Mail },
    { id: 'seo', name: t('dashboardWebConfig.seoSettings'), icon: Info },
    { id: 'advanced', name: t('dashboardWebConfig.advanced'), icon: BarChart3 },
    { id: 'security', name: t('createAccount.system'), icon: Lock },
]

const handleSave = () => {
    console.log('Lưu toàn bộ cấu hình:', settings.value)
    // Giả lập thông báo
}
</script>

<template>
    <div class="h-screen bg-slate-50 flex flex-col overflow-hidden">
        <!-- TOPBAR -->
        <header class="bg-white/80 backdrop-blur-md border-b border-gray-200/60 px-6 py-2 shrink-0 z-50">
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                    <div class="w-8 h-8 bg-amber-600 rounded-lg flex items-center justify-center shadow-sm">
                        <Settings class="text-white" :size="18" />
                    </div>
                    <h2 class="text-sm font-bold text-gray-800">{{ t('dashboardWebConfig.systemConfiguration') }}</h2>
                </div>

                <div class="flex items-center gap-1.5">
                    <AppIconButton :icon="isDark ? Moon : Sun" :label="t('dashboardWebConfig.toggleTheme')" @click="isDark = !isDark" />

                    <div class="relative">
                        <AppIconButton :icon="Bell" :label="t('notify.info')" />
                        <span v-if="notificationCount > 0" class="pointer-events-none absolute top-1 right-1 w-3.5 h-3.5 bg-red-500 rounded-full flex items-center justify-center text-[9px] font-bold text-white ring-2 ring-white">
                            {{ notificationCount }}
                        </span>
                    </div>

                    <div class="w-[1px] h-4 bg-gray-200 mx-1"></div>

                    <div class="relative ml-1">
                        <button @click="isProfileOpen = !isProfileOpen" class="flex items-center gap-2 p-1 rounded-lg hover:bg-gray-100 transition-all group">
                            <img :src="user.avatar" class="w-8 h-8 rounded-lg object-cover border border-gray-200" alt="Avatar" />
                            <div class="flex flex-col items-start hidden md:flex leading-tight">
                                <span class="text-xs font-bold text-gray-700">{{ user.name }}</span>
                                <span class="text-[9px] text-gray-400 font-medium uppercase tracking-tighter">{{ user.role }}</span>
                            </div>
                            <ChevronDown :size="14" class="text-gray-400 group-hover:text-gray-600 transition-transform" :class="{ 'rotate-180': isProfileOpen }" />
                        </button>
                    </div>
                </div>
            </div>
        </header>

        <!-- MAIN CONTENT -->
        <main class="flex-1 p-4 md:p-6 overflow-y-auto">
            <div class="max-w-6xl mx-auto space-y-6">
                
                <!-- Tab Navigation (Scrollable) -->
                <div class="flex overflow-x-auto gap-2 p-1 bg-gray-200/50 rounded-xl w-full no-scrollbar">
                    <button 
                        v-for="tab in tabs" 
                        :key="tab.id"
                        @click="activeTab = tab.id"
                        :class="[
                            'flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap shrink-0',
                            activeTab === tab.id ? 'bg-white text-amber-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                        ]"
                    >
                        <component :is="tab.icon" :size="14" />
                        {{ tab.name }}
                    </button>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    
                    <!-- Left Column: Form Fields (75%) -->
                    <div class="lg:col-span-3 space-y-6">
                        <div class="bg-white rounded-2xl border border-gray-200/60 shadow-sm p-6">
                            
                            <!-- Tab: General Info -->
                            <div v-if="activeTab === 'general'" class="space-y-6 animate-in fade-in duration-300">
                                <h3 class="text-sm font-bold text-gray-800 flex items-center gap-2">
                                    <Globe :size="16" class="text-amber-600" /> {{ t('common.basicInformation') }}
                                </h3>
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div class="space-y-1.5">
                                        <label class="text-[11px] font-bold text-gray-400 uppercase">{{ t('dashboardWebConfig.websiteName') }}</label>
                                        <input v-model="settings.siteName" type="text" class="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-amber-500" />
                                    </div>
                                    <div class="space-y-1.5">
                                        <label class="text-[11px] font-bold text-gray-400 uppercase">{{ t('dashboardWebConfig.slogan') }}</label>
                                        <input v-model="settings.slogan" type="text" class="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-amber-500" />
                                    </div>
                                </div>
                                <div class="space-y-1.5">
                                    <label class="text-[11px] font-bold text-gray-400 uppercase">{{ t('dashboardWebConfig.shortIntroductionFooterText') }}</label>
                                    <textarea rows="3" class="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-amber-500"></textarea>
                                </div>
                            </div>

                            <!-- Tab: Visual & Brand -->
                            <div v-if="activeTab === 'visual'" class="space-y-6 animate-in fade-in duration-300">
                                <h3 class="text-sm font-bold text-gray-800 flex items-center gap-2">
                                    <Palette :size="16" class="text-amber-600" /> {{ t('dashboardWebConfig.brandIdentity') }}
                                </h3>
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <!-- Logo Upload -->
                                    <div class="space-y-3">
                                        <label class="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{{ t('dashboardWebConfig.mainLogoHeader') }}</label>
                                        <div class="relative group h-32 border-2 border-dashed border-gray-200 rounded-2xl flex items-center justify-center bg-slate-50 transition-colors hover:border-amber-300">
                                            <img :src="settings.logoUrl" class="max-h-20 max-w-full grayscale group-hover:grayscale-0 transition-all" alt="Logo preview" />
                                            <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-2xl transition-opacity">
                                                <AppIconButton class="bg-white shadow-lg" :icon="Plus" :label="t('dashboardWebConfig.mainLogoHeader')" />
                                            </div>
                                        </div>
                                    </div>
                                    <!-- Favicon Upload -->
                                    <div class="space-y-3">
                                        <label class="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{{ t('dashboardWebConfig.faviconBrowserTab') }}</label>
                                        <div class="relative group h-32 border-2 border-dashed border-gray-200 rounded-2xl flex items-center justify-center bg-slate-50 transition-colors hover:border-amber-300">
                                            <div class="w-12 h-12 bg-white rounded-lg border border-gray-100 shadow-sm flex items-center justify-center font-bold text-amber-600">GP</div>
                                            <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-2xl transition-opacity">
                                                <AppIconButton class="bg-white shadow-lg" :icon="Plus" :label="t('dashboardWebConfig.faviconBrowserTab')" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <!-- Theme Color -->
                                <div class="p-4 bg-slate-50 border border-gray-100 rounded-xl space-y-3">
                                    <label class="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{{ t('dashboardWebConfig.brandColor') }}</label>
                                    <div class="flex items-center gap-4">
                                        <input v-model="settings.primaryColor" type="color" class="w-12 h-12 rounded-lg border-2 border-white shadow-sm cursor-pointer" />
                                        <div class="flex-1">
                                            <p class="text-xs font-bold text-gray-700">{{ settings.primaryColor.toUpperCase() }}</p>
                                            <p class="text-[10px] text-gray-400 italic">{{ t('dashboardWebConfig.theSystemAutomaticallyAppliesThis') }}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Tab: Email SMTP -->
                            <div v-if="activeTab === 'smtp'" class="space-y-6 animate-in fade-in duration-300">
                                <div class="flex items-center justify-between">
                                    <h3 class="text-sm font-bold text-gray-800 flex items-center gap-2">
                                        <Mail :size="16" class="text-amber-600" /> {{ t('dashboardWebConfig.notificationEmailSettings') }}
                                    </h3>
                                    <AppButton :icon="PlugZap" variant="outline" size="sm">{{ t('dashboardWebConfig.testConnection') }}</AppButton>
                                </div>
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div class="space-y-1.5">
                                        <label class="text-[11px] font-bold text-gray-400 uppercase">SMTP Host</label>
                                        <input v-model="settings.smtpHost" placeholder="smtp.gmail.com" type="text" class="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-amber-500" />
                                    </div>
                                    <div class="space-y-1.5">
                                        <label class="text-[11px] font-bold text-gray-400 uppercase">SMTP Port</label>
                                        <input placeholder="587" type="text" class="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-amber-500" />
                                    </div>
                                    <div class="space-y-1.5">
                                        <label class="text-[11px] font-bold text-gray-400 uppercase">{{ t('dashboardWebConfig.emailAccount') }}</label>
                                        <input v-model="settings.smtpUser" type="email" class="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-amber-500" />
                                    </div>
                                    <div class="space-y-1.5">
                                        <label class="text-[11px] font-bold text-gray-400 uppercase">{{ t('dashboardWebConfig.appPassword') }}</label>
                                        <input type="password" placeholder="••••••••••••••••" class="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-amber-500" />
                                    </div>
                                </div>
                            </div>

                            <!-- Tab: Advanced (Analytics / Maps) -->
                            <div v-if="activeTab === 'advanced'" class="space-y-6 animate-in fade-in duration-300">
                                <h3 class="text-sm font-bold text-gray-800 flex items-center gap-2">
                                    <BarChart3 :size="16" class="text-amber-600" /> {{ t('dashboardWebConfig.thirdPartyIntegrations') }}
                                </h3>
                                <div class="space-y-4">
                                    <div class="space-y-1.5">
                                        <label class="text-[11px] font-bold text-gray-400 uppercase flex items-center gap-2">Google Analytics Tracking ID</label>
                                        <input v-model="settings.googleAnalytics" type="text" placeholder="G-XXXXXXXXXX" class="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-amber-500" />
                                    </div>
                                    <div class="space-y-1.5">
                                        <label class="text-[11px] font-bold text-gray-400 uppercase flex items-center gap-2">{{ t('dashboardWebConfig.embedGoogleMapsIframe') }}</label>
                                        <textarea rows="4" class="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg font-mono outline-none focus:border-amber-500"></textarea>
                                    </div>
                                </div>
                            </div>

                            <!-- Tab: SEO -->
                            <div v-if="activeTab === 'seo'" class="space-y-6 animate-in fade-in duration-300">
                                <h3 class="text-sm font-bold text-gray-800 flex items-center gap-2">
                                    <Info :size="16" class="text-amber-600" /> {{ t('dashboardWebConfig.defaultSeo') }}
                                </h3>
                                <div class="space-y-4">
                                    <div class="space-y-1.5">
                                        <label class="text-[11px] font-bold text-gray-400 uppercase">{{ t('dashboardWebConfig.homePageMetaTitle') }}</label>
                                        <input v-model="settings.seoTitle" type="text" class="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-amber-500" />
                                    </div>
                                    <div class="space-y-1.5">
                                        <label class="text-[11px] font-bold text-gray-400 uppercase">{{ t('dashboardWebConfig.homePageMetaDescription') }}</label>
                                        <textarea v-model="settings.seoDesc" rows="4" class="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-amber-500"></textarea>
                                    </div>
                                </div>
                            </div>

                            <!-- Tab: Security & Mode -->
                            <div v-if="activeTab === 'security'" class="space-y-6 animate-in fade-in duration-300">
                                <h3 class="text-sm font-bold text-gray-800 flex items-center gap-2">
                                    <Lock :size="16" class="text-amber-600" /> {{ t('dashboardWebConfig.systemOperations') }}
                                </h3>
                                <div class="space-y-4">
                                    <!-- Maintenance -->
                                    <div class="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-center justify-between">
                                        <div class="flex items-start gap-3">
                                            <div class="p-2 bg-white rounded-lg text-amber-600 shadow-sm"><Info :size="16" /></div>
                                            <div>
                                                <p class="text-xs font-bold text-amber-900">{{ t('dashboardWebConfig.maintenanceMode') }}</p>
                                                <p class="text-[10px] text-amber-700">{{ t('dashboardWebConfig.onlyAdminsCanAccessThe') }}</p>
                                            </div>
                                        </div>
                                        <AppSwitch v-model="settings.maintenanceMode" :label="t('dashboardWebConfig.maintenanceMode')" />
                                    </div>
                                    <!-- Log system -->
                                    <div class="p-4 bg-slate-50 border border-gray-100 rounded-2xl flex items-center justify-between">
                                        <div class="flex items-start gap-3">
                                            <div class="p-2 bg-white rounded-lg text-slate-600 shadow-sm"><Settings :size="16" /></div>
                                            <div>
                                                <p class="text-xs font-bold text-slate-900">{{ t('dashboardWebConfig.debugMode') }}</p>
                                                <p class="text-[10px] text-slate-500">{{ t('dashboardWebConfig.showDetailedErrorMessagesIn') }}</p>
                                            </div>
                                        </div>
                                        <AppSwitch v-model="debugMode" :label="t('dashboardWebConfig.debugMode')" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Right Column: Control Panel (25%) -->
                    <div class="lg:col-span-1 space-y-6">
                        <div class="bg-white rounded-2xl border border-gray-200/60 shadow-sm p-5 space-y-5 sticky top-0">
                            <h3 class="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{{ t('common.action') }}</h3>
                            
                            <div class="space-y-3">
                                <div class="flex items-center justify-between text-xs">
                                    <span class="text-gray-500">{{ t('dashboardWebConfig.updated') }}</span>
                                    <span class="font-bold text-gray-700">{{ t('dashboardWebConfig.justNow') }}</span>
                                </div>
                                <div class="flex items-center justify-between text-xs">
                                    <span class="text-gray-500">{{ t('dashboardWebConfig.version') }}</span>
                                    <span class="font-bold text-amber-600">v2.4.0</span>
                                </div>
                            </div>

                            <div class="pt-4 space-y-2.5">
                                <AppButton :icon="Save" block @click="handleSave">{{ t('common.saveChanges') }}</AppButton>
                                <AppButton :icon="RotateCcw" variant="secondary" block>{{ t('dashboardWebConfig.revert') }}</AppButton>
                            </div>

                            <div class="h-[1px] bg-gray-100"></div>

                            <AppButton :icon="Trash2" variant="danger-soft" block>{{ t('dashboardWebConfig.clearWebCache') }}</AppButton>
                        </div>

                        <!-- Guide Card -->
                        <div class="p-5 bg-gradient-to-br from-amber-600 to-amber-700 rounded-2xl text-white shadow-lg shadow-amber-200/50">
                            <Info :size="24" class="mb-3 opacity-60" />
                            <p class="text-xs font-bold mb-1">{{ t('dashboardWebConfig.needHelp') }}</p>
                            <p class="text-[10px] leading-relaxed opacity-90">{{ t('dashboardWebConfig.contactTheTechnicalTeamIf') }}</p>
                        </div>
                    </div>

                </div>
            </div>
        </main>
    </div>
</template>

<style scoped>
.animate-in { animation-duration: 300ms; animation-fill-mode: both; }
@keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
.fade-in { animation-name: fade-in; }

.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

input:focus, textarea:focus {
    box-shadow: 0 0 0 4px rgba(217, 119, 6, 0.1);
    border-color: #d97706;
}
</style>
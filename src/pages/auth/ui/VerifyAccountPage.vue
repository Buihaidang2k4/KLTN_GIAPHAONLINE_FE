<script setup lang="ts">
import AppButton from '@/shared/ui/AppButton.vue'
import { ref, onMounted, onUnmounted } from 'vue'
import { ShieldCheck, ArrowLeft, KeyRound, ClipboardCheck, RefreshCw } from 'lucide-vue-next'
import logo from '@/assets/images/Logo_GiaPha.png'
import { useVerifyAccountMutation } from '@/entities/user/api/useVerifyAccountMutation'
import { useReSendTokenVerifyAccountMutation } from '@/entities/user/api/useReSendTokenVerifyAccountMutation';
import { useRoute } from 'vue-router';
import { t } from '@/shared/i18n'


const { verifyAccountAsync } = useVerifyAccountMutation();
const { reSendTokenVerifyAsync } = useReSendTokenVerifyAccountMutation();

const token = ref('')
const isVerifying = ref(false)
const countdown = ref(60)
const isPasted = ref(false)
const route = useRoute();
const emailParam = ref<string | string[]>('');

let timer: ReturnType<typeof setInterval>;

// Xử lý đếm ngược gửi lại mã
onMounted(() => {
    const email = route.params.email || route.query.email;
    emailParam.value = email as string || '';

    timer = setInterval(() => {
        if (countdown.value > 0) countdown.value--
    }, 1000)
})

onUnmounted(() => {
    clearInterval(timer)
})

const handleVerify = async () => {
    if (!token.value) return
    isVerifying.value = true
    try {
        await verifyAccountAsync(token.value);
    } catch (error) {
        console.error('Error occurred while verifying account:', error);
    } finally {
        isVerifying.value = false
    }
}

const handleResend = async () => {
    if (countdown.value === 0) {
        try {
            await reSendTokenVerifyAsync(emailParam.value as string);
            countdown.value = 60

        } catch (error) {
            console.error('Error occurred while resending verification token:', error);
        }
    }
}

const onInput = () => {
    isPasted.value = token.value.length > 20
}
</script>

<template>
    <div class="min-h-screen relative overflow-hidden bg-surface-muted text-brand-hover">
        <!-- Lớp nền họa tiết đồng bộ -->
        <div class="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(194,161,92,0.18),_transparent_35%)]"></div>
        <div class="absolute inset-5 md:inset-8 border border-accent-line/60 rounded-4xl"></div>
        <div class="absolute inset-7 md:inset-10 border border-brand/20 rounded-[28px]"></div>

        <!-- Hoa văn góc (giữ style cổ điển) -->
        <div class="absolute top-0 left-0 w-48 h-48 opacity-10 pointer-events-none">
            <div class="absolute top-10 left-10 w-24 h-24 border-t-2 border-l-2 border-accent rounded-tl-[60px]">
            </div>
        </div>

        <div class="relative z-10 min-h-screen flex items-center justify-center px-3 py-6 sm:px-6 sm:py-12">
            <div class="w-full max-w-xl">
                <div
                    class="relative bg-white/60 backdrop-blur-lg rounded-[40px] border border-accent-line/50 shadow-[0_30px_100px_rgba(56,42,17,0.2)] overflow-hidden">
                    <div class="h-2 bg-linear-to-r from-brand via-accent to-brand"></div>

                    <div class="px-8 md:px-12 py-12">
                        <!-- Header thông báo -->
                        <div class="flex flex-col items-center text-center mb-10">
                            <div class="relative mb-8">
                                <div class="absolute inset-0 rounded-full bg-accent/20 blur-2xl scale-125"></div>
                                <div
                                    class="relative w-32 h-32 rounded-full bg-surface-muted border-2 border-accent-line/60 flex items-center justify-center shadow-xl">
                                    <img :src="logo" alt="GiaPhaOnline" class="w-24 h-24 object-contain" />
                                </div>
                                <div
                                    class="absolute -bottom-2 -right-2 bg-brand text-surface-muted p-2.5 rounded-full border-4 border-white shadow-lg">
                                    <ShieldCheck :size="24" />
                                </div>
                            </div>

                            <h2 class="text-3xl md:text-4xl font-bold text-brand-hover tracking-tight">{{ t('verifyAccount.verifyRegistration') }}
                            </h2>
                            <p class="mt-4 text-brand-muted leading-relaxed max-w-sm">
                                {{ t('verifyAccount.weSentAUniqueVerification') }}
                            </p>
                        </div>

                        <!-- Trường nhập mã Token dài -->
                        <form @submit.prevent="handleVerify" class="space-y-8">
                            <div class="space-y-3">
                                <div class="flex items-center justify-between px-2">
                                    <label class="app-label block">
                                        {{ t('verifyAccount.verificationCodeSecurityToken') }}
                                    </label>
                                    <span v-if="isPasted"
                                        class="flex items-center gap-1 text-[10px] text-green-700 font-bold bg-green-100 px-2 py-0.5 rounded-full">
                                        <ClipboardCheck :size="12" /> {{ t('verifyAccount.codePasted') }}
                                    </span>
                                </div>

                                <div class="relative group">
                                    <div
                                        class="absolute left-5 top-1/2 -translate-y-1/2 text-accent-line group-focus-within:text-brand transition-colors">
                                        <KeyRound :size="22" />
                                    </div>
                                    <input v-model="token" type="text" :placeholder="t('verifyAccount.pasteTheTokenHere')"
                                        @input="onInput"
                                        class="app-control w-full pl-14 font-mono" />
                                </div>
                                <p class="text-[11px] text-ink-muted italic px-2">
                                    {{ t('verifyAccount.theCodeIsALong') }}
                                </p>
                            </div>

                            <!-- Nút hành động -->
                            <AppButton :icon="ShieldCheck" size="lg" block type="submit" :loading="isVerifying" :disabled="!token">
                                {{ isVerifying ? t('verifyAccount.verifying') : t('verifyAccount.activateAccount') }}
                            </AppButton>
                        </form>

                        <!-- Footer & Gửi lại -->
                        <div class="mt-10 pt-8 border-t border-accent-line/20 flex flex-col items-center gap-5">
                            <div class="text-sm">
                                <span class="text-brand-muted">{{ t('verifyAccount.didntGetTheEmail') }}</span>
                                <AppButton :icon="RefreshCw" variant="ghost" class="ml-2" @click="handleResend" :disabled="countdown > 0">
                                    {{ t('verifyAccount.resendCodeValue', { value: countdown > 0 ? `(${countdown}s)` : '' }) }}
                                </AppButton>
                            </div>

                            <RouterLink to="/register"
                                class="flex items-center gap-2 text-sm font-semibold text-brand-hover opacity-70 hover:opacity-100 transition-opacity">
                                <ArrowLeft :size="16" /> {{ t('verifyAccount.backToRegistration') }}
                            </RouterLink>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
@keyframes shimmer {
    100% {
        transform: translateX(100%);
    }
}

input::placeholder {
    letter-spacing: normal;
}

input {
    /* Đảm bảo mã token dài không bị che khuất */
    word-break: break-all;
}
</style>
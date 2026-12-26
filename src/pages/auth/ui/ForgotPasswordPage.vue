<script setup lang="ts">
import AppButton from '@/shared/ui/AppButton.vue'
import { computed, reactive } from 'vue'
import { KeyRound } from 'lucide-vue-next'
import logo from '@/assets/images/Logo_GiaPha.png'
import { useResetPassword } from '@/entities/user/api/useForgotPassword'
import { validateEmail } from '@/shared/composables/validate/useAuthValidate'
import { validateConfirmPassword, validatePassword } from '@/shared/composables/validate/useResetPasswordValidate'
import { useRouter } from 'vue-router'
import { t } from '@/shared/i18n'

const form = reactive({ email: '', phoneNumber: '', newPassword: '', confirmPassword: '' })
const touched = reactive({ email: false, phoneNumber: false, newPassword: false, confirmPassword: false })

const errors = computed(() => ({
  email: validateEmail(form.email) || '',
  phoneNumber: form.phoneNumber.trim() ? '' : t('register.pleaseEnterYourPhoneNumber'),
  newPassword: validatePassword(form.newPassword),
  confirmPassword: validateConfirmPassword(form.newPassword, form.confirmPassword),
}))
const errorOf = (field: keyof typeof touched) => (touched[field] ? errors.value[field] : '')

const { mutate: resetPassword, isPending } = useResetPassword()
const router = useRouter()

const submit = () => {
  Object.keys(touched).forEach((field) => (touched[field as keyof typeof touched] = true))
  if (Object.values(errors.value).some(Boolean)) return
  resetPassword({ ...form, email: form.email.trim() }, { onSuccess: () => router.replace('/login') })
}
</script>

<template>
  <div class="min-h-screen relative overflow-hidden bg-surface-muted text-brand-hover">
    <div
      class="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(194,161,92,0.18),_transparent_35%),radial-gradient(circle_at_bottom,_rgba(35,64,48,0.12),_transparent_35%)]">
    </div>

    <div class="absolute inset-0 opacity-[0.08] mix-blend-multiply pointer-events-none">
      <div
        class="w-full h-full bg-[linear-gradient(to_right,rgba(35,64,48,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(35,64,48,0.06)_1px,transparent_1px)] bg-position-[36px_36px]">
      </div>
    </div>

    <div class="absolute inset-5 md:inset-8 border border-accent-line/60 rounded-4xl"></div>
    <div class="absolute inset-7 md:inset-10 border border-brand/20 rounded-[28px]"></div>

    <div class="absolute top-0 left-0 w-64 h-64 opacity-20 pointer-events-none">
      <div class="relative w-full h-full">
        <div class="absolute top-8 left-8 w-36 h-36 border-t-4 border-l-4 border-accent rounded-tl-[90px]"></div>
        <div class="absolute top-20 left-20 w-20 h-20 border-t-2 border-l-2 border-brand rounded-tl-[60px]"></div>
      </div>
    </div>

    <div class="absolute top-0 right-0 w-64 h-64 opacity-20 pointer-events-none scale-x-[-1]">
      <div class="relative w-full h-full">
        <div class="absolute top-8 left-8 w-36 h-36 border-t-4 border-l-4 border-accent rounded-tl-[90px]"></div>
        <div class="absolute top-20 left-20 w-20 h-20 border-t-2 border-l-2 border-brand rounded-tl-[60px]"></div>
      </div>
    </div>

    <div class="absolute bottom-0 left-0 w-64 h-64 opacity-20 pointer-events-none scale-y-[-1]">
      <div class="relative w-full h-full">
        <div class="absolute top-8 left-8 w-36 h-36 border-t-4 border-l-4 border-accent rounded-tl-[90px]"></div>
        <div class="absolute top-20 left-20 w-20 h-20 border-t-2 border-l-2 border-brand rounded-tl-[60px]"></div>
      </div>
    </div>

    <div class="absolute bottom-0 right-0 w-64 h-64 opacity-20 pointer-events-none scale-x-[-1] scale-y-[-1]">
      <div class="relative w-full h-full">
        <div class="absolute top-8 left-8 w-36 h-36 border-t-4 border-l-4 border-accent rounded-tl-[90px]"></div>
        <div class="absolute top-20 left-20 w-20 h-20 border-t-2 border-l-2 border-brand rounded-tl-[60px]"></div>
      </div>
    </div>

    <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div class="w-[680px] h-[680px] rounded-full border border-accent/20"></div>
      <div class="absolute w-[560px] h-[560px] rounded-full border border-brand/15"></div>
      <div class="absolute w-[440px] h-[440px] rounded-full border border-accent/10"></div>
    </div>

    <div class="relative z-10 min-h-screen flex items-center justify-center px-3 py-6 sm:px-6 sm:py-12">
      <div class="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div class="hidden lg:flex flex-col justify-center pr-8">
          <div class="mb-8">
            <div class="inline-flex items-center gap-3 mb-5">
              <div class="w-12 h-[2px] bg-accent"></div>
              <span class="uppercase tracking-[0.35em] text-sm text-accent-strong">
                {{ t('forgotPassword.recoverAccess') }}
              </span>
            </div>

            <h1 class="text-6xl font-bold leading-[1.05] text-brand-hover">
              GiaPhaOnline
            </h1>

            <p class="mt-6 text-xl leading-relaxed text-brand max-w-xl">
              {{ t('forgotPassword.enterYourRegisteredEmailTo') }}
            </p>
          </div>

          <div class="space-y-4 text-brand-muted">
            <div class="flex items-center gap-3">
              <span class="w-2.5 h-2.5 rounded-full bg-accent"></span>
              <span>{{ t('forgotPassword.secureAccountRecoveryByEmail') }}</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="w-2.5 h-2.5 rounded-full bg-brand"></span>
              <span>{{ t('forgotPassword.keepPreservingYourFamilysHistory') }}</span>
            </div>
          </div>
        </div>

        <div class="relative">
          <div
            class="absolute -inset-3 rounded-[36px] bg-linear-to-br from-accent/20 via-transparent to-brand/20 blur-xl">
          </div>

          <div
            class="relative bg-white/55 backdrop-blur-md rounded-[36px] border border-accent-line/50 shadow-[0_20px_80px_rgba(56,42,17,0.18)] overflow-hidden">
            <div class="h-2 bg-linear-to-r from-brand via-accent to-brand"></div>

            <div class="px-5 sm:px-8 md:px-12 py-6 sm:py-10 md:py-12">
              <div class="flex flex-col items-center text-center">
                <div class="relative mb-6">
                  <div class="absolute inset-0 rounded-full bg-accent/20 blur-2xl scale-110"></div>
                  <div
                    class="relative w-24 h-24 sm:w-36 sm:h-36 md:w-40 md:h-40 rounded-full bg-surface-muted border-2 border-accent-line/60 flex items-center justify-center shadow-[0_10px_40px_rgba(68,52,23,0.18)]">
                    <img :src="logo" alt="GiaPhaOnline Logo" class="w-18 h-18 sm:w-28 sm:h-28 md:w-32 md:h-32 object-contain" />
                  </div>
                </div>

                <p class="uppercase tracking-[0.28em] text-xs text-accent-strong mb-2">
                  {{ t('forgotPassword.recoverPassword') }}
                </p>
                <h2 class="text-3xl md:text-4xl font-bold text-brand-hover">
                  {{ t('forgotPassword.forgotPassword') }}
                </h2>
                <p class="mt-3 text-brand-muted max-w-md leading-relaxed">
                  {{ t('forgotPassword.weWillSendPasswordReset') }}
                </p>
              </div>

              <div class="flex items-center justify-center gap-4 my-8">
                <div class="w-16 h-px bg-accent-line"></div>
                <div class="w-3 h-3 rounded-full border border-accent"></div>
                <div class="w-24 h-px bg-brand/40"></div>
                <div class="w-3 h-3 rounded-full border border-accent"></div>
                <div class="w-16 h-px bg-accent-line"></div>
              </div>

              <form class="space-y-5" @submit.prevent="submit">

                <div>
                  <label for="reset-email" class="block mb-2 text-sm font-medium text-brand">Email</label>
                  <input id="reset-email" v-model="form.email" type="email" autocomplete="email" class="app-control"
                    :class="{ 'app-control--error': errorOf('email') }" @blur="touched.email = true" />
                  <p v-if="errorOf('email')" class="mt-2 text-sm text-red-600">{{ errorOf('email') }}</p>
                </div>

                <div>
                  <label for="reset-phoneNumber" class="block mb-2 text-sm font-medium text-brand">{{ t('forgotPassword.phoneNumber') }}</label>
                  <input id="reset-phoneNumber" v-model="form.phoneNumber" type="tel" autocomplete="tel" class="app-control"
                    :class="{ 'app-control--error': errorOf('phoneNumber') }" @blur="touched.phoneNumber = true" />
                  <p v-if="errorOf('phoneNumber')" class="mt-2 text-sm text-red-600">{{ errorOf('phoneNumber') }}</p>
                </div>

                <div>
                  <label for="reset-newPassword" class="block mb-2 text-sm font-medium text-brand">{{ t('forgotPassword.newPassword') }}</label>
                  <input id="reset-newPassword" v-model="form.newPassword" type="password" autocomplete="new-password" class="app-control"
                    :class="{ 'app-control--error': errorOf('newPassword') }" @blur="touched.newPassword = true" />
                  <p v-if="errorOf('newPassword')" class="mt-2 text-sm text-red-600">{{ errorOf('newPassword') }}</p>
                </div>

                <div>
                  <label for="reset-confirmPassword" class="block mb-2 text-sm font-medium text-brand">{{ t('forgotPassword.confirmPassword') }}</label>
                  <input id="reset-confirmPassword" v-model="form.confirmPassword" type="password" autocomplete="new-password" class="app-control"
                    :class="{ 'app-control--error': errorOf('confirmPassword') }" @blur="touched.confirmPassword = true" />
                  <p v-if="errorOf('confirmPassword')" class="mt-2 text-sm text-red-600">{{ errorOf('confirmPassword') }}</p>
                </div>

                <AppButton :icon="KeyRound" size="lg" block type="submit" :loading="isPending">
                  {{ t('forgotPassword.sendPasswordResetRequest') }}
                </AppButton>
              </form>

              <div class="mt-8 text-center">
                <p class="text-brand-muted">
                  {{ t('forgotPassword.rememberYourPassword') }}
                  <RouterLink to="/login" class="font-semibold text-brand-hover hover:text-accent-strong transition">
                    {{ t('nav.login') }}
                  </RouterLink>
                </p>
              </div>
            </div>

            <div class="px-8 pb-6">
              <div class="flex items-center justify-center gap-3 text-accent-strong/80">
                <span class="w-10 h-px bg-accent-line"></span>
                <span class="text-xs tracking-[0.28em] uppercase">
                  {{ t('common.genealogyRootsConnection') }}
                </span>
                <span class="w-10 h-px bg-accent-line"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="absolute bottom-6 left-1/2 -translate-x-1/2 hidden md:flex items-center gap-4 opacity-40">
      <span class="w-20 h-px bg-accent"></span>
      <span class="w-2.5 h-2.5 rounded-full border border-brand"></span>
      <span class="w-28 h-px bg-brand"></span>
      <span class="w-2.5 h-2.5 rounded-full border border-brand"></span>
      <span class="w-20 h-px bg-accent"></span>
    </div>
  </div>
</template>

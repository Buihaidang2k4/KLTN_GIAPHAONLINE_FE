<script setup lang="ts">
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { ref } from 'vue'
import { User, Mail, Phone, Lock, Eye, EyeOff, Users, UserPlus } from 'lucide-vue-next'
import logo from '@/assets/images/Logo_GiaPha.png'
import { useRegisterForm } from '@/features/auth-forms/ui/useRegisterForm'
import { t } from '@/shared/i18n'

const { registerForm, registerHandler, errors, isRegistering } = useRegisterForm();

const showPassword = ref(false);
const showConfirmPassword = ref(false);
const agreeTerms = ref(false);
const maxlengthPhone = 13;

const onSubmit = () => registerHandler({ agreeTerms: agreeTerms.value });

</script>

<template>
  <div class="min-h-screen relative overflow-hidden bg-surface-muted text-brand-hover">
    <!-- nền -->
    <div
      class="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(194,161,92,0.18),_transparent_35%),radial-gradient(circle_at_bottom,_rgba(35,64,48,0.12),_transparent_35%)]">
    </div>

    <!-- texture -->
    <div class="absolute inset-0 opacity-[0.08] mix-blend-multiply pointer-events-none">
      <div
        class="w-full h-full bg-[linear-gradient(to_right,rgba(35,64,48,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(35,64,48,0.06)_1px,transparent_1px)] bg-[size:36px_36px]">
      </div>
    </div>

    <!-- viền -->
    <div class="absolute inset-5 md:inset-8 border border-accent-line/60 rounded-4xl"></div>
    <div class="absolute inset-7 md:inset-10 border border-brand/20 rounded-[28px]"></div>

    <!-- hoa văn góc -->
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

    <!-- vòng tròn mờ -->
    <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div class="w-190 h-190 rounded-full border border-accent/20"></div>
      <div class="absolute w-155 h-155 rounded-full border border-brand/15"></div>
      <div class="absolute w-125 h-125 rounded-full border border-accent/10"></div>
    </div>

    <div class="relative z-10 min-h-screen flex items-center justify-center px-3 py-6 sm:px-6 sm:py-12">
      <div class="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <!-- bên trái -->
        <div class="hidden lg:flex flex-col justify-center pr-8">
          <div class="mb-8">
            <div class="inline-flex items-center gap-3 mb-5">
              <div class="w-12 h-0.5 bg-accent"></div>
              <span class="uppercase tracking-[0.35em] text-sm text-accent-strong">
                {{ t('register.startYourDigitalGenealogy') }}
              </span>
            </div>

            <h1 class="text-6xl font-bold leading-[1.05] text-brand-hover">
              GiaPhaOnline
            </h1>

            <p class="mt-6 text-xl leading-relaxed text-brand max-w-xl">
              {{ t('register.createAnAccountToStart') }}
            </p>
          </div>

          <div class="space-y-4 text-brand-muted">
            <div class="flex items-center gap-3">
              <span class="w-2.5 h-2.5 rounded-full bg-accent"></span>
              <span>{{ t('register.createAndManageAVisual') }}</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="w-2.5 h-2.5 rounded-full bg-brand"></span>
              <span>{{ t('register.storePhotosDocumentsAndFamily') }}</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="w-2.5 h-2.5 rounded-full bg-accent"></span>
              <span>{{ t('register.inviteMembersToBuildThe') }}</span>
            </div>
          </div>
        </div>

        <!-- bên phải -->
        <div class="relative">
          <div
            class="absolute -inset-3 rounded-[36px] bg-linear-to-br from-accent/20 via-transparent to-brand/20 blur-xl">
          </div>

          <div
            class="relative bg-white/55 backdrop-blur-md rounded-[36px] border border-accent-line/50 shadow-[0_20px_80px_rgba(56,42,17,0.18)] overflow-hidden">
            <div class="h-2 bg-linear-to-r from-brand via-accent to-brand"></div>

            <div class="px-5 sm:px-8 md:px-12 py-6 sm:py-10 md:py-12">
              <!-- logo -->
              <div class="flex flex-col items-center text-center">
                <div class="relative mb-6">
                  <div class="absolute inset-0 rounded-full bg-accent/20 blur-2xl scale-110"></div>
                  <div
                    class="relative w-24 h-24 sm:w-36 sm:h-36 md:w-40 md:h-40 rounded-full bg-surface-muted border-2 border-accent-line/60 flex items-center justify-center shadow-[0_10px_40px_rgba(68,52,23,0.18)]">
                    <img :src="logo" alt="GiaPhaOnline Logo" class="w-18 h-18 sm:w-28 sm:h-28 md:w-32 md:h-32 object-contain" />
                  </div>
                </div>

                <p class="uppercase tracking-[0.28em] text-xs text-accent-strong mb-2">
                  {{ t('register.startANewJourney') }}
                </p>
                <h2 class="text-3xl md:text-4xl font-bold text-brand-hover">
                  {{ t('register.createAnAccount') }}
                </h2>
                <p class="mt-3 text-brand-muted max-w-md leading-relaxed">
                  {{ t('register.createAnAccountToDigitise') }}
                </p>
              </div>

              <!-- phân cách -->
              <div class="flex items-center justify-center gap-4 my-8">
                <div class="w-16 h-px bg-accent-line"></div>
                <div class="w-3 h-3 rounded-full border border-accent"></div>
                <div class="w-24 h-px bg-brand/40"></div>
                <div class="w-3 h-3 rounded-full border border-accent"></div>
                <div class="w-16 h-px bg-accent-line"></div>
              </div>

              <!-- form -->
              <form class="space-y-5" @submit.prevent="onSubmit">
                <div class="grid md:grid-cols-2 gap-5">
                  <div>
                    <label class="block mb-2 text-sm font-medium text-brand">
                      {{ t('common.fullName') }}
                    </label>
                    <div
                      class="flex items-center gap-3 rounded-2xl border border-accent-line/50 bg-surface/80 px-4 py-3 focus-within:border-brand focus-within:shadow-[0_0_0_4px_rgba(47,90,67,0.08)] transition">
                      <User class="w-5 h-5 text-accent-strong" />
                      <input v-model="registerForm.fullName" type="text" :placeholder="t('register.enterFullName')"
                        class="w-full bg-transparent outline-none text-brand-hover placeholder:text-ink-muted" />
                    </div>
                    <!-- show error  -->
                    <p v-if="errors.fullName" class="mt-2 text-sm text-red-600">
                      {{ errors.fullName }}
                    </p>
                  </div>

                  <div>
                    <label class="block mb-2 text-sm font-medium text-brand">
                      {{ t('register.familyName') }}
                    </label>
                    <div
                      class="flex items-center gap-3 rounded-2xl border border-accent-line/50 bg-surface/80 px-4 py-3 focus-within:border-brand focus-within:shadow-[0_0_0_4px_rgba(47,90,67,0.08)] transition">
                      <User class="w-5 h-5 text-accent-strong" />
                      <input v-model="registerForm.familyName" type="text" :placeholder="t('register.enterFamilyName')"
                        class="w-full bg-transparent outline-none text-brand-hover placeholder:text-ink-muted" />
                    </div>
                    <!-- show error  -->
                    <p v-if="errors.familyName" class="mt-2 text-sm text-red-600">
                      {{ errors.familyName }}
                    </p>
                  </div>

                  <div>
                    <label class="block mb-2 text-sm font-medium text-brand">
                      Email
                    </label>
                    <div
                      class="flex items-center gap-3 rounded-2xl border border-accent-line/50 bg-surface/80 px-4 py-3 focus-within:border-brand focus-within:shadow-[0_0_0_4px_rgba(47,90,67,0.08)] transition">
                      <Mail class="w-5 h-5 text-accent-strong" />
                      <input v-model="registerForm.email" type="email" :placeholder="t('forgotPasswordVerifyOtp.enterEmail')"
                        class="w-full bg-transparent outline-none text-brand-hover placeholder:text-ink-muted" />
                    </div>
                    <!-- show error  -->
                    <p v-if="errors.email" class="mt-2 text-sm text-red-600">
                      {{ errors.email }}
                    </p>

                  </div>

                  <div>
                    <label class="block mb-2 text-sm font-medium text-brand">
                      {{ t('common.phoneNumber') }}
                    </label>
                    <div
                      class="flex items-center gap-3 rounded-2xl border border-accent-line/50 bg-surface/80 px-4 py-3 focus-within:border-brand focus-within:shadow-[0_0_0_4px_rgba(47,90,67,0.08)] transition">
                      <Phone class="w-5 h-5 text-accent-strong" />
                      <input :maxlength="maxlengthPhone" v-model="registerForm.phoneNumber" type="text"
                        :placeholder="t('registerForInvitation.enterPhoneNumber')"
                        class="w-full bg-transparent outline-none text-brand-hover placeholder:text-ink-muted" />
                    </div>
                    <!-- show error  -->
                    <p v-if="errors.phoneNumber" class="mt-2 text-sm text-red-600">
                      {{ errors.phoneNumber }}
                    </p>
                  </div>

                  <div>
                    <label class="block mb-2 text-sm font-medium text-brand">
                      {{ t('auth.login.password') }}
                    </label>
                    <div
                      class="flex items-center gap-3 rounded-2xl border border-accent-line/50 bg-surface/80 px-4 py-3 focus-within:border-brand focus-within:shadow-[0_0_0_4px_rgba(47,90,67,0.08)] transition">
                      <Lock class="w-5 h-5 text-accent-strong" />
                      <input v-model="registerForm.password" :type="showPassword ? 'text' : 'password'"
                        :placeholder="t('registerForInvitation.createAPassword')"
                        class="w-full bg-transparent outline-none text-brand-hover placeholder:text-ink-muted" />
                      <AppIconButton
                          :icon="showPassword ? EyeOff : Eye"
                          :label="showPassword ? t('common.hidePassword') : t('common.showPassword')"
                          size="sm"
                          @click="showPassword = !showPassword" />
                    </div>
                    <!-- show error  -->
                    <p v-if="errors.password" class="mt-2 text-sm text-red-600">
                      {{ errors.password }}
                    </p>
                  </div>

                  <div>
                    <label class="block mb-2 text-sm font-medium text-brand">
                      {{ t('common.confirmPassword') }}
                    </label>
                    <div
                      class="flex items-center gap-3 rounded-2xl border border-accent-line/50 bg-surface/80 px-4 py-3 focus-within:border-brand focus-within:shadow-[0_0_0_4px_rgba(47,90,67,0.08)] transition">
                      <Lock class="w-5 h-5 text-accent-strong" />
                      <input v-model="registerForm.confirmPassword" :type="showConfirmPassword ? 'text' : 'password'"
                        :placeholder="t('registerForInvitation.reEnterPassword')"
                        class="w-full bg-transparent outline-none text-brand-hover placeholder:text-ink-muted" />
                      <AppIconButton
                          :icon="showConfirmPassword ? EyeOff : Eye"
                          :label="showConfirmPassword ? t('common.hidePassword') : t('common.showPassword')"
                          size="sm"
                          @click="showConfirmPassword = !showConfirmPassword" />
                    </div>
                    <!-- show error  -->
                    <p v-if="errors.confirmPassword" class="mt-2 text-sm text-red-600">
                      {{ errors.confirmPassword }}
                    </p>
                  </div>
                </div>

                <!-- box ghi chú -->
                <div class="rounded-2xl border border-accent-line/40 bg-surface/70 p-4">
                  <div class="flex items-start gap-3">
                    <Users class="w-5 h-5 text-accent-strong mt-0.5" />
                    <p class="text-sm leading-relaxed text-brand-muted">
                      {{ t('register.afterRegisteringYouCanCreate') }}
                    </p>
                  </div>
                </div>

                <div class="pt-1">
                  <label class="flex items-start gap-3 text-sm text-brand-muted cursor-pointer">
                    <input v-model="agreeTerms" type="checkbox"
                      class="mt-1 w-4 h-4 rounded border-accent text-brand focus:ring-brand" />
                    <span class="leading-relaxed">
                      {{ t('registerForInvitation.iAgreeToThe') }}
                      <span class="font-medium text-brand-hover">
                        {{ t('registerForInvitation.termsOfUse') }}
                      </span>
                      {{ t('registerForInvitation.and') }}
                      <span class="font-medium text-brand-hover">
                        {{ t('registerForInvitation.privacyPolicy') }}
                      </span>
                      {{ t('registerForInvitation.ofGiaphaonline') }}
                    </span>
                  </label>
                </div>

                <p v-if="!agreeTerms" class="text-sm text-amber-600">
                  {{ t('auth.register.agreeRequired') }}
                </p>

                <AppButton
                    :icon="UserPlus"
                    size="lg"
                    block
                    type="submit"
                    :loading="isRegistering"
                    class="mt-3"
                    :disabled="!agreeTerms || isRegistering">
                    {{ t('register.createAGiaphaonlineAccount') }}
                </AppButton>
              </form>

              <!-- footer -->
              <div class="mt-8 text-center">
                <p class="text-brand-muted">
                  {{ t('registerForInvitation.alreadyHaveAnAccount') }}
                  <RouterLink to="/login" class="font-semibold text-brand-hover hover:text-accent-strong transition">
                    {{ t('registerForInvitation.signInNow') }}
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

    <!-- họa tiết đáy -->
    <div class="absolute bottom-6 left-1/2 -translate-x-1/2 hidden md:flex items-center gap-4 opacity-40">
      <span class="w-20 h-px bg-accent"></span>
      <span class="w-2.5 h-2.5 rounded-full border border-brand"></span>
      <span class="w-28 h-px bg-brand"></span>
      <span class="w-2.5 h-2.5 rounded-full border border-brand"></span>
      <span class="w-20 h-px bg-accent"></span>
    </div>
  </div>
</template>
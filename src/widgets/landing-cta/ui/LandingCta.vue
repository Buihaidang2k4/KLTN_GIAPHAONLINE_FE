<script setup lang="ts">
import AppButton from '@/shared/ui/AppButton.vue'
import { reactive, ref } from 'vue'
import { Send, Mail, User, MessageSquare, CheckCircle2 } from 'lucide-vue-next'
import { useCreateFeedbackMutation } from '@/entities/feedback/api/useFeedbacks'
import { getApiErrorMessage } from '@/shared/utils/get-api-error-message'
import { notify } from '@/shared/utils/notify'
import { t } from '@/shared/i18n'
import { FEEDBACK_TYPE } from '@/shared/constants/type.constants'

const form = reactive({
    name: '',
    email: '',
    subject: '',
    message: '',
})

const errors = reactive({
    name: '',
    email: '',
    subject: '',
    message: '',
})

const success = ref(false)
const { mutateAsync: createFeedback, isPending: sending } = useCreateFeedbackMutation()

const clearErrors = () => {
    errors.name = ''
    errors.email = ''
    errors.subject = ''
    errors.message = ''
}

const validate = () => {
    clearErrors()
    let ok = true

    if (!form.name.trim()) {
        errors.name = t('register.pleaseEnterYourFullName')
        ok = false
    }
    if (!form.email.trim()) {
        errors.email = t('common.pleaseEnterYourEmail')
        ok = false
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
        errors.email = t('common.invalidEmail')
        ok = false
    }
    if (!form.subject.trim()) {
        errors.subject = t('landingCta.pleaseEnterATopic')
        ok = false
    }
    if (!form.message.trim()) {
        errors.message = t('createFeedback.pleaseEnterTheContent')
        ok = false
    }

    return ok
}

const handleSubmit = async () => {
    if (!validate()) return

    success.value = false

    try {
        await createFeedback({
            type: FEEDBACK_TYPE.OTHER,
            subject: form.subject.trim(),
            content: [
                form.message.trim(),
                '',
                '---',
                t('landingCta.nameValue', { value: form.name.trim() }),
                `Email: ${form.email.trim()}`,
            ].join('\n'),
        })

        success.value = true
        form.name = ''
        form.email = ''
        form.subject = ''
        form.message = ''
        notify.success(t('notify.success'), t('landingCta.yourFeedbackHasBeenSent'))
    } catch (err) {
        notify.error(t('landingCta.couldNotSendYourFeedback'), getApiErrorMessage(err))
    }
}
</script>

<template>
    <section class="py-16 md:py-28 bg-surface-muted relative overflow-hidden">

        <!-- nền trang trí -->
        <div class="absolute inset-0 opacity-10">
            <div class="absolute top-0 left-0 w-96 h-96 bg-accent blur-3xl"></div>
            <div class="absolute bottom-0 right-0 w-96 h-96 bg-[#2f4a3d] blur-3xl"></div>
        </div>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">

            <!-- header -->
            <div class="text-center mb-16">

                <div class="flex justify-center items-center gap-4 mb-6">
                    <span class="w-16 h-[2px] bg-accent"></span>
                    <span class="text-[#6b5534] tracking-widest uppercase text-sm">
                        {{ t('landingCta.contactTheAdministrators') }}
                    </span>
                    <span class="w-16 h-[2px] bg-accent"></span>
                </div>

                <h2 class="text-4xl md:text-5xl font-bold text-brand mb-6">
                    {{ t('landingCta.sendFeedbackToGiaphaonline') }}
                </h2>

                <p class="text-brand-muted max-w-2xl mx-auto text-lg">
                    {{ t('landingCta.weAreAlwaysWorkingTo') }}
                </p>

            </div>

            <!-- layout -->
            <div class="grid lg:grid-cols-2 gap-12 items-center">

                <!-- FORM -->
                <div class="bg-[#f7f2e8] border border-accent-line rounded-3xl p-6 md:p-10 shadow-xl relative">

                    <!-- hoa văn -->
                    <div class="absolute -top-5 left-10 flex items-center gap-3">
                        <span class="w-12 h-[2px] bg-accent"></span>
                        <span class="w-3 h-3 rounded-full border border-accent"></span>
                        <span class="w-12 h-[2px] bg-accent"></span>
                    </div>

                    <form class="space-y-6" @submit.prevent="handleSubmit">

                        <!-- name -->
                        <div>
                            <label class="block mb-2 text-sm font-semibold text-brand">
                                {{ t('common.fullName') }}
                            </label>

                            <div
                                class="flex items-center gap-3 border border-accent-line rounded-xl px-4 py-3 focus-within:border-accent">
                                <User class="w-5 h-5 text-accent" />

                                <input v-model="form.name" type="text" :placeholder="t('landingCta.johnNguyen')"
                                    class="w-full bg-transparent outline-none text-brand" />
                            </div>
                            <p v-if="errors.name" class="mt-1 text-sm text-red-600">{{ errors.name }}</p>
                        </div>

                        <!-- email -->
                        <div>
                            <label class="block mb-2 text-sm font-semibold text-brand">
                                Email
                            </label>

                            <div
                                class="flex items-center gap-3 border border-accent-line rounded-xl px-4 py-3 focus-within:border-accent">
                                <Mail class="w-5 h-5 text-accent" />

                                <input v-model="form.email" type="email" placeholder="email@example.com"
                                    class="w-full bg-transparent outline-none text-brand" />
                            </div>
                            <p v-if="errors.email" class="mt-1 text-sm text-red-600">{{ errors.email }}</p>
                        </div>

                        <!-- subject -->
                        <div>
                            <label class="block mb-2 text-sm font-semibold text-brand">
                                {{ t('landingCta.topic') }}
                            </label>

                            <div
                                class="flex items-center gap-3 border border-accent-line rounded-xl px-4 py-3 focus-within:border-accent">
                                <MessageSquare class="w-5 h-5 text-accent" />

                                <input v-model="form.subject" type="text" :placeholder="t('landingCta.bugReportSuggestion')"
                                    class="w-full bg-transparent outline-none text-brand" />
                            </div>
                            <p v-if="errors.subject" class="mt-1 text-sm text-red-600">{{ errors.subject }}</p>
                        </div>

                        <!-- message -->
                        <div>
                            <label class="block mb-2 text-sm font-semibold text-brand">
                                {{ t('common.content') }}
                            </label>

                            <textarea v-model="form.message" rows="5" :placeholder="t('landingCta.enterYourFeedback')"
                                class="app-control w-full"></textarea>
                            <p v-if="errors.message" class="mt-1 text-sm text-red-600">{{ errors.message }}</p>
                        </div>

                        <!-- success -->
                        <div v-if="success"
                            class="flex items-center gap-2 text-green-700 bg-green-50 border border-green-200 px-4 py-3 rounded-xl">
                            <CheckCircle2 class="w-5 h-5" />
                            {{ t('landingCta.yourFeedbackWasSentSuccessfully') }}
                        </div>

                        <!-- button -->
                        <div class="pt-2">

                            <AppButton :icon="Send" size="lg" block type="submit" :loading="sending">
                                {{ t('common.sendFeedback') }}
                            </AppButton>

                        </div>

                    </form>

                </div>

                <!-- IMAGE -->
                <div class="relative">

                    <div class="rounded-3xl overflow-hidden shadow-2xl border border-accent-line">

                        <img src="https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=1600"
                            :alt="t('landingCta.aFamilyReunited')"
                            class="w-full h-64 sm:h-80 md:h-[520px] object-cover" />

                    </div>

                    <!-- overlay text -->
                    <div class="absolute bottom-8 left-8 right-8 bg-white/80 backdrop-blur rounded-2xl p-6">

                        <h3 class="text-xl font-bold text-brand mb-2">
                            {{ t('landingCta.preservingFamilyHistory') }}
                        </h3>

                        <p class="text-brand-muted text-sm leading-relaxed">
                            {{ t('landingCta.giaphaonlineHelpsYouDigitiseYour') }}
                        </p>

                    </div>

                </div>

            </div>

        </div>

    </section>
</template>

<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import { reactive } from "vue"
import { Send, UserPlus, Mail, ShieldCheck, MessageSquare, Scroll, ArrowLeft } from 'lucide-vue-next'
import { t } from '@/shared/i18n'

type InvitePayload = {
    invitedEmail: string
    roleName: string
    message: string
}

type FormField = keyof InvitePayload

const emit = defineEmits<{
    (e: "close"): void
    (e: "submit", payload: InvitePayload): void
}>()

const form = reactive<InvitePayload>({
    invitedEmail: "",
    roleName: "",
    message: ""
})

const errors = reactive<Record<FormField, string>>({
    invitedEmail: "",
    roleName: "",
    message: ""
})

const touched = reactive<Record<FormField, boolean>>({
    invitedEmail: false,
    roleName: false,
    message: false
})

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const validators: Record<FormField, () => boolean> = {
    invitedEmail: () => {
        if (!form.invitedEmail.trim()) {
            errors.invitedEmail = t('createAccount.emailIsRequired')
            return false
        }

        if (!emailRegex.test(form.invitedEmail)) {
            errors.invitedEmail = t('common.invalidEmail')
            return false
        }

        errors.invitedEmail = ""
        return true
    },

    roleName: () => {
        if (!form.roleName.trim()) {
            errors.roleName = t('addFamilyInvitationMember.pleaseSelectAPermission')
            return false
        }

        errors.roleName = ""
        return true
    },

    message: () => {
        if (form.message.length > 200) {
            errors.message = t('addFamilyInvitationMember.messageMustNotExceed200')
            return false
        }

        errors.message = ""
        return true
    }
}

function validateField(field: FormField) {
    return validators[field]()
}

function handleBlur(field: FormField) {
    touched[field] = true
    validateField(field)
}

function handleInput(field: FormField) {
    if (!touched[field]) return
    validateField(field)
}

function validateForm() {
    return (Object.keys(form) as FormField[]).every((field) => {
        touched[field] = true
        return validateField(field)
    })
}

function handleSubmit() {
    if (!validateForm()) return
    emit("submit", { ...form })
}

function handleClose() {
    emit("close")
}

</script>

<template>
    <AppModal
        :open="true"
        :title="t('addFamilyInvitationMember.inviteANewMember')"
        :subtitle="t('addFamilyInvitationMember.inviteRelativesToHelpManage')"
        :icon="UserPlus"
        @close="handleClose"
    >
        <!-- Subtle Decoration -->

        <!-- Header -->

        <!-- Form Body -->

            <form id="inviteForm" @submit.prevent="handleSubmit" class="space-y-6 pt-2">

                <!-- Email -->
                <div class="space-y-1.5">
                    <label class="app-label flex items-center gap-2">
                        <Mail :size="14" class="text-amber-600/70" />
                        {{ t('addFamilyInvitationMember.inviteeEmail') }} <span class="text-red-400">*</span>
                    </label>
                    <input v-model="form.invitedEmail" type="email" placeholder="VD: nguyenvan@gmail.com"
                        class="app-control" :class="{ 'app-control--error': touched.invitedEmail && errors.invitedEmail }"
                        @input="handleInput('invitedEmail')" @blur="handleBlur('invitedEmail')" />
                    <p v-if="touched.invitedEmail && errors.invitedEmail" class="mt-1 ml-1 block text-[10px] font-bold text-red-500 animate-in fade-in slide-in-from-top-1">
                        {{ errors.invitedEmail }}
                    </p>
                </div>

                <!-- Vai trò -->
                <div class="space-y-1.5">
                    <label class="app-label flex items-center gap-2">
                        <ShieldCheck :size="14" class="text-amber-600/70" />
                        {{ t('addFamilyInvitationMember.rolePermissions') }} <span class="text-red-400">*</span>
                    </label>
                    <select v-model="form.roleName"
                        class="app-control" :class="{ 'app-control--error': touched.roleName && errors.roleName }"
                        @change="handleInput('roleName')" @blur="handleBlur('roleName')">
                        <option disabled value="">{{ t('addFamilyInvitationMember.selectPermissions') }}</option>
                        <option value="FAMILY_VIEWER">{{ t('addFamilyInvitationMember.viewerReadOnly') }}</option>
                        <option value="FAMILY_EDITOR">{{ t('addFamilyInvitationMember.editorCanEditData') }}</option>
                        <option value="FAMILY_ADMIN">{{ t('addFamilyInvitationMember.administratorFullAccess') }}</option>
                    </select>
                    <p v-if="touched.roleName && errors.roleName" class="mt-1 ml-1 block text-[10px] font-bold text-red-500 animate-in fade-in slide-in-from-top-1">
                        {{ errors.roleName }}
                    </p>
                </div>

                <!-- Lời nhắn -->
                <div class="space-y-1.5">
                    <label class="app-label flex items-center gap-2">
                        <MessageSquare :size="14" class="text-amber-600/70" />
                        {{ t('addFamilyInvitationMember.invitationMessage') }}
                    </label>
                    <textarea v-model="form.message" rows="3"
                        :placeholder="t('addFamilyInvitationMember.writeAWarmMessageTo')"
                        class="app-control" :class="{ 'app-control--error': touched.message && errors.message }"
                        @input="handleInput('message')" @blur="handleBlur('message')" />
                    <p v-if="touched.message && errors.message" class="mt-1 ml-1 block text-[10px] font-bold text-red-500 animate-in fade-in slide-in-from-top-1">
                        {{ errors.message }}
                    </p>
                </div>

                <!-- Note -->
                <div class="mt-6 p-4 bg-amber-50/40 rounded-2xl border border-amber-100/30 flex items-start gap-3">
                    <Scroll :size="16" class="text-amber-600 shrink-0 mt-0.5" />
                    <div>
                        <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{{ t('addFamilyInvitationMember.note') }}</p>
                        <p class="text-[11px] font-bold text-slate-700 leading-relaxed">
                            {{ t('addFamilyInvitationMember.theInvitationIsSentStraight') }}
                        </p>
                    </div>
                </div>
            </form>

        <!-- Fixed Footer Actions -->

        <!-- Decorative footer line -->

        <template #footer>
            <div class="flex items-center justify-end gap-3">
                <AppButton :icon="ArrowLeft" variant="secondary" @click="handleClose">
                    {{ t('common.back') }}
                </AppButton>

                <AppButton :icon="Send" type="submit" form="inviteForm">
                    {{ t('addFamilyInvitationMember.sendInvitation') }}
                </AppButton>
            </div>
        </template>
    </AppModal>
</template>

<style scoped>

.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #3a3a2815;
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #3a3a2830;
}


.rounded-\[2\.5rem\]::before {
    content: '';
    position: absolute;
    top: 20px;
    left: 20px;
    width: 40px;
    height: 40px;
    border-top: 2px solid rgba(217, 119, 6, 0.08);
    border-left: 2px solid rgba(217, 119, 6, 0.08);
    border-radius: 12px 0 0 0;
    pointer-events: none;
}
</style>

<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import { ref } from "vue"
import type { FamilyMemberRes, FamilyMemberRoleType } from "@/shared/types/family/family-member.types"
import { X, Check, UserCog } from 'lucide-vue-next'
import { t } from '@/shared/i18n'

const props = defineProps<{
    member: FamilyMemberRes
}>()

const emit = defineEmits<{
    close: []
    submit: [newRole: FamilyMemberRoleType]
}>()

const selectedRole = ref<FamilyMemberRoleType>(props.member.roleName as FamilyMemberRoleType)

const rolesList = [
    { value: "FAMILY_ADMIN", label: t('common.administrator'), desc: t('updateMemberRole.hasAllPermissions') },
    { value: "FAMILY_EDITOR", label: t('common.editor'), desc: t('updateMemberRole.canAddAndEditFamily') },
    { value: "FAMILY_VIEWER", label: t('common.viewer'), desc: t('updateMemberRole.canOnlyViewTheFamily') }
]

function handleSubmit() {
    emit("submit", selectedRole.value)
}
</script>

<template>
    <AppModal
        :open="true"
        :title="t('updateMemberRole.changeRole')"
        :subtitle="t('updateMemberRole.changePermissionsForFullname', { fullName: member.fullName })"
        :icon="UserCog"
        size="sm"
        @close="emit('close')"
    >
        <form @submit.prevent="handleSubmit" class="space-y-4">
            <div class="space-y-3">
                <label v-for="role in rolesList" :key="role.value"
                    class="flex items-start gap-3 p-3.5 border rounded-xl cursor-pointer transition-all"
                    :class="selectedRole === role.value ? 'border-slate-800 bg-slate-50/50' : 'border-slate-200 hover:bg-slate-50/30'">
                    <input type="radio" v-model="selectedRole" :value="role.value" name="member-role"
                        class="mt-1 h-4 w-4 accent-slate-800 cursor-pointer" />
                    <div class="select-none">
                        <span class="block text-sm font-medium text-slate-800">{{ role.label }}</span>
                        <span class="block text-xs text-slate-500 mt-0.5 leading-relaxed">{{ role.desc }}</span>
                    </div>
                </label>
            </div>

            <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <AppButton :icon="X" variant="secondary" @click="emit('close')">
                    {{ t('common.cancel2') }}
                </AppButton>
                <AppButton :icon="Check" type="submit">
                    {{ t('updateMemberRole.confirmAndSave') }}
                </AppButton>
            </div>
        </form>
    </AppModal>
</template>
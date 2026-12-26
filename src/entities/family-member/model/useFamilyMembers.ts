import { computed, type Ref } from 'vue'
import type { FamilyMemberRes } from '@/shared/types/family/family-member.types'
import { t } from '@/shared/i18n'
import { FAMILY_MEMBER_STATUS } from '@/shared/constants/type.constants'

const MEMBER_STATUS = {
    get [FAMILY_MEMBER_STATUS.ACTIVE]() { return t('common.active') },
    get [FAMILY_MEMBER_STATUS.LEFT]() { return t('familyMembers.left') },
    get [FAMILY_MEMBER_STATUS.REMOVED]() { return t('familyMembers.removed') },
    get [FAMILY_MEMBER_STATUS.BLOCKED]() { return t('familyMembers.blocked') },
}

export function useFamilyMembers(members: Ref<FamilyMemberRes[]>) {

    const safeMembers = computed(() =>
        members.value.filter(Boolean)
    )

    const getMemberStatusLabel = (status: FamilyMemberRes['status']) =>
        MEMBER_STATUS[status] ?? t('familyMembers.unknown')

    const activeMembers = computed(() =>
        safeMembers.value.filter(m => m.status === FAMILY_MEMBER_STATUS.ACTIVE)
    )

    return {
        safeMembers,
        activeMembers,
        getMemberStatusLabel,
    }
}
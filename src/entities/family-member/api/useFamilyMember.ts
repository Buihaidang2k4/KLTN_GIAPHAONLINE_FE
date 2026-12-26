import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { familyMemberService } from '@/shared/api/family-member.service'
import { QUERY_KEYS } from '@/shared/lib/query-keys/query-keys'
import { roleKey } from '@/entities/user/api/useRoles'
import { notify } from '@/shared/utils/notify'
import type { UpdateFamilyMemberRoleReq } from '@/shared/types/family/family-member.types'
import { t } from '@/shared/i18n'

export const familyMemberKey = {
    all: ['family-members'] as const,
    lists: () => [...familyMemberKey.all, 'list'] as const,
    list: (familyId: MaybeRefOrGetter<number | null | undefined>) =>
        [...familyMemberKey.lists(), toValue(familyId)] as const,
}

export function useFamilyMembersQuery(familyId: MaybeRefOrGetter<number | null | undefined>) {
    const resolvedId = computed(() => toValue(familyId))

    return useQuery({
        queryKey: computed(() => familyMemberKey.list(resolvedId)),
        queryFn: () => familyMemberService.getFamilyMembersByFamilyId(resolvedId.value!),
        enabled: computed(() => !!resolvedId.value),
        staleTime: 1000 * 60 * 5,
    })
}

export function useUpdateMemberRoleMutation() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ familyId, targetAccountId, data }: {
            familyId: MaybeRefOrGetter<number | null | undefined>
            targetAccountId: MaybeRefOrGetter<number | null | undefined>
            data: UpdateFamilyMemberRoleReq
        }) => familyMemberService.updateMemberRole(familyId, targetAccountId, data),

        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({ queryKey: familyMemberKey.lists() })
            queryClient.invalidateQueries({ queryKey: familyMemberKey.all })
            queryClient.invalidateQueries({ queryKey: roleKey.myRoles() })
            queryClient.invalidateQueries({ queryKey: roleKey.myRolesByFamily(variables.familyId) })
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNT.MY_INFO })

            notify.success(t('notify.info'), t('familyMember.memberPermissionUpdated'))
        },
        onError: (error: any) => {
            console.error("Lỗi cập nhật quyền:", error)
            notify.error(t('common.failed'), t('familyMember.couldNotUpdateMemberPermission'))
        }
    })
}


export function useRemoveMemberMutation() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ familyId, targetAccountId }: {
            familyId: MaybeRefOrGetter<number | null | undefined>
            targetAccountId: MaybeRefOrGetter<number | null | undefined>
        }) => familyMemberService.removeMember(familyId, targetAccountId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: familyMemberKey.lists() })
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FAMILY.all })
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FAMILY.list() })
            queryClient.invalidateQueries({ queryKey: familyMemberKey.all })
        },
    })
}

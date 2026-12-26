import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query"
import { familyInvitationService } from "@/shared/api/family-invitation.service"
import type { PageParams } from "@/shared/types/page-response.types"
import { computed, toValue, type MaybeRef, type MaybeRefOrGetter, type Ref } from "vue"
import type {
    CreateFamilyInvitationReq,
    InviteInvitationMemberRes
} from "@/shared/types/family/family-invitation.types"
import type { ApiResponse } from "@/shared/types/api-response.types"
import { notify } from "@/shared/utils/notify"
import { QUERY_KEYS } from "@/shared/lib/query-keys/query-keys"
import { familyMemberKey } from "./useFamilyMember"
import { t } from '@/shared/i18n'
import { normalizePageParams } from '@/shared/lib/pagination/normalize-page-params'

// ==================== Query Keys ====================

export const invitationKey = {
    all: ['family-invitation'] as const,

    receiveds: () => [...invitationKey.all, 'received'] as const,
    received: (params?: MaybeRefOrGetter<PageParams>) => [
        ...invitationKey.receiveds(),
        toValue(params)?.page ?? 0,
        toValue(params)?.size ?? 10,
        toValue(params)?.sort ?? '',
    ] as const,

    sents: () => [...invitationKey.all, 'sent'] as const,
    sent: (params?: MaybeRefOrGetter<PageParams>) => [
        ...invitationKey.sents(),
        toValue(params)?.page ?? 0,
        toValue(params)?.size ?? 10,
        toValue(params)?.sort ?? '',
    ] as const,
}

// ==================== Helpers ====================

// ==================== Queries ====================

export function useInvitationReceivedQuery(params?: Ref<PageParams>) {
    const resolved = computed(() => normalizePageParams(params))

    return useQuery({
        queryKey: computed(() => invitationKey.received(resolved.value)),
        queryFn: () =>
            familyInvitationService.getMyReceivedInvitations(resolved.value),
        staleTime: 30_000,
        placeholderData: (prevData) => prevData
    })
}

export function useInvitationSentQuery(params?: MaybeRef<PageParams>) {
    const resolved = computed(() => normalizePageParams(params))

    return useQuery({
        queryKey: computed(() => invitationKey.sent(resolved.value)),
        queryFn: () =>
            familyInvitationService.getMySendInvitations(resolved.value),
        staleTime: 30_000,
        placeholderData: (prevData) => prevData
    })
}

// ==================== Mutations ====================

type InviteMemberVariables = {
    familyId: number
    data: CreateFamilyInvitationReq
}

export function useInviteMemberMutation() {
    const queryClient = useQueryClient()

    return useMutation<ApiResponse<InviteInvitationMemberRes>, Error, InviteMemberVariables>({
        mutationFn: ({ familyId, data }) =>
            familyInvitationService.inviteMember(familyId, data),

        onSuccess: async (response) => {
            queryClient.invalidateQueries({
                queryKey: invitationKey.sents()
            })

            const link = response.data?.inviteLink
            if (!link) {
                notify.success(t('notify.info'), t('familyInvitation.invitationSent'))
                return
            }
            // Người được mời chưa có tài khoản: không có mail, chép link để người mời tự gửi
            const copied = await navigator.clipboard.writeText(link).then(() => true, () => false)
            notify.success(t('familyInvitation.invitationSent'),
                copied ? t('familyInvitation.linkCopied') : t('familyInvitation.copyLinkFromList'))
        },
        retry: false
    })
}

export function useAcceptInvitationMutation() {
    const queryClient = useQueryClient()

    return useMutation<ApiResponse<void>, Error, string>({
        mutationFn: (token: string) => familyInvitationService.acceptInvitation(token),

        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: invitationKey.receiveds(), refetchType: 'all' });
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FAMILY.all, refetchType: 'all' });
            queryClient.invalidateQueries({ queryKey: familyMemberKey.all, refetchType: 'all' });
            queryClient.invalidateQueries({ queryKey: familyMemberKey.lists(), refetchType: 'all' });

            notify.success(t('notify.info'), t('familyInvitation.invitationAccepted'))
        }
    })
}

export function useRejectInvitationMutation() {
    const queryClient = useQueryClient()

    return useMutation<ApiResponse<void>, Error, string>({
        mutationFn: (token) => familyInvitationService.rejectInvitation(token),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: invitationKey.all
            })

            notify.success(t('notify.info'), t('familyInvitation.invitationDeclined'))
        }
    })
}

export function useCancelInvitationMutation() {
    const queryClient = useQueryClient()

    return useMutation<ApiResponse<void>, Error, number>({
        mutationFn: (invitationId) =>
            familyInvitationService.cancelInvitation(invitationId),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: invitationKey.sents()
            })

            notify.success(t('notify.info'), t('familyInvitation.invitationCancelledSuccessfully'))
        }
    })
}
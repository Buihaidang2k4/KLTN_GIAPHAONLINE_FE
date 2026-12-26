import type { FamilyInvitationStatus } from '@/shared/constants/type.constants'
export interface CreateFamilyInvitationReq {
    invitedEmail: string;
    roleName: string;
    message: string;
}

export type { FamilyInvitationStatus } from '@/shared/constants/type.constants'

export interface InviteInvitationMemberRes {
    familyInvitationId: number
    familyName: string
    roleName: string
    invitedEmail: string
    invitedByAccountId: number
    invitedByEmail: string
    message: string
    invitationStatus: FamilyInvitationStatus
    inviteToken: string
    inviteLink?: string | null
    createdAt: string
    expiredAt: string
}
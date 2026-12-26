import api from "@/shared/api/http-client";
import type { ApiResponse } from "@/shared/types/api-response.types";
import type { CreateFamilyInvitationReq, InviteInvitationMemberRes } from "@/shared/types/family/family-invitation.types";
import type { PageParams, PageResponse } from "@/shared/types/page-response.types";

export const familyInvitationService = {
    getMySendInvitations: async (params?: PageParams): Promise<ApiResponse<PageResponse<InviteInvitationMemberRes>>> => {
        const res = await api.get<ApiResponse<PageResponse<InviteInvitationMemberRes>>>('/family-invitations/sent', { params });
        return res.data;
    },

    getMyReceivedInvitations: async (params?: PageParams): Promise<ApiResponse<PageResponse<InviteInvitationMemberRes>>> => {
        const res = await api.get<ApiResponse<PageResponse<InviteInvitationMemberRes>>>('/family-invitations/received', { params });
        return res.data;
    },

    inviteMember: async (familyId: number, data: CreateFamilyInvitationReq): Promise<ApiResponse<InviteInvitationMemberRes>> => {
        const res = await api.post<ApiResponse<InviteInvitationMemberRes>>(`/family-invitations/family/${familyId}`, data);
        return res.data;
    },

    acceptInvitation: async (token: string): Promise<ApiResponse<void>> => {
        const res = await api.post<ApiResponse<void>>(`/family-invitations/${token}/accept`);
        return res.data;
    },

    rejectInvitation: async (token: string): Promise<ApiResponse<void>> => {
        const res = await api.post<ApiResponse<void>>(`/family-invitations/${token}/reject`);
        return res.data;
    },

    cancelInvitation: async (invitationId: number): Promise<ApiResponse<void>> => {
        const res = await api.post<ApiResponse<void>>(`/family-invitations/${invitationId}/cancel`);
        return res.data;
    }
}
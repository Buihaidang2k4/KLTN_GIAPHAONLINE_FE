import type { FamilyMemberRes, UpdateFamilyMemberRoleReq } from "@/shared/types/family/family-member.types";
import api from "@/shared/api/http-client";
import type { ApiResponse } from "@/shared/types/api-response.types";
import { toValue, type MaybeRefOrGetter } from "vue";

export const familyMemberService = {

    getFamilyMembersByFamilyId: async (familyId: MaybeRefOrGetter<number | null | undefined>): Promise<ApiResponse<FamilyMemberRes[]>> => {
        const res = await api.get<ApiResponse<FamilyMemberRes[]>>(`/family-members/family/${toValue(familyId)}`);
        return res.data;
    },



    removeMember: async (
        familyId: MaybeRefOrGetter<number | null | undefined>,
        targetAccountId: MaybeRefOrGetter<number | null | undefined>,
    ): Promise<ApiResponse<void>> => {
        const res = await api.delete(`/family-members/family/${toValue(familyId)}/members/${toValue(targetAccountId)}`);
        return res.data;
    },

    updateMemberRole: async (
        familyId: MaybeRefOrGetter<number | null | undefined>,
        targetAccountId: MaybeRefOrGetter<number | null | undefined>,
        data: UpdateFamilyMemberRoleReq
    ): Promise<ApiResponse<void>> => {
        const res = await api.patch<ApiResponse<void>>(
            `/family-members/family/${toValue(familyId)}/members/${toValue(targetAccountId)}/role`,
            data
        );
        return res.data;
    }
}

import type { ApiResponse } from "@/shared/types/api-response.types";
import type { FamilySubscriptionRes, FamilySubscriptionCheckQuotaRes } from "@/shared/types/family/family-subscription.types";
import api from "@/shared/api/http-client";


export const familySubscriptionService = {
    getByFamily: async (familyId: number): Promise<ApiResponse<FamilySubscriptionRes>> => {
        const res = await api.get(`/family-subscriptions/family/${familyId}`);
        return res.data
    },
    getFamilySubByQuotaUsage: async (familyId: number): Promise<ApiResponse<FamilySubscriptionCheckQuotaRes>> => {
        const res = await api.get(`/family-subscriptions/family/${familyId}/usage`);
        return res.data;
    }
}
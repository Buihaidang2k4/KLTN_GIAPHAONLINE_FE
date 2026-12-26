import api from "@/shared/api/http-client"
import type { ApiResponse } from "@/shared/types/api-response.types"
import type { PageParams, PageResponse } from "@/shared/types/page-response.types"
import type { FamilyRes } from "@/shared/types/family/family.types"

export const familyService = {

    getAllFamiliesCurrentAccount: async (
        params?: PageParams
    ): Promise<ApiResponse<PageResponse<FamilyRes>>> => {
        const res = await api.get<ApiResponse<PageResponse<FamilyRes>>>("/families/mine", { params })
        return res.data
    },

    getFamilyById: async (
        familyId: number
    ): Promise<ApiResponse<FamilyRes>> => {
        const res = await api.get<ApiResponse<FamilyRes>>(`/families/${familyId}`)
        return res.data
    },

    getAllFamilies: async (): Promise<ApiResponse<PageResponse<FamilyRes>>> => {
        const res = await api.get<ApiResponse<PageResponse<FamilyRes>>>("/families")
        return res.data
    },

}
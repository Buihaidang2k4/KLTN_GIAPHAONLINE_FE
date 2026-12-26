import api from "@/shared/api/http-client"
import type { ApiResponse } from "@/shared/types/api-response.types"
import type { FamilyPostFilter, FamilyPostReq, FamilyPostRes } from "@/shared/types/family/post.types"
import type { PageResponse } from "@/shared/types/page-response.types"

const postsUrl = (familyId: number) => `/families/${familyId}/posts`

const buildPostFormData = (data: FamilyPostReq, thumbnail?: File | null) => {
    const formData = new FormData()
    formData.append("data", new Blob([JSON.stringify(data)], { type: "application/json" }))
    if (thumbnail) formData.append("thumbnail", thumbnail)
    return formData
}

export const familyPostService = {
    getByFamily: async (familyId: number, filter: FamilyPostFilter): Promise<ApiResponse<PageResponse<FamilyPostRes>>> => {
        const res = await api.get(postsUrl(familyId), {
            params: {
                page: filter.page ?? 0,
                size: filter.size ?? 10,
                sort: filter.sort ?? "createdAt,desc",
                keyword: filter.keyword || undefined,
                categoryId: filter.categoryId ?? undefined,
                status: filter.status ?? undefined,
            }
        })
        return res.data
    },

    getById: async (familyId: number, postId: number): Promise<ApiResponse<FamilyPostRes>> => {
        const res = await api.get(`${postsUrl(familyId)}/${postId}`)
        return res.data
    },

    create: async (familyId: number, data: FamilyPostReq, thumbnail?: File | null): Promise<ApiResponse<FamilyPostRes>> => {
        const res = await api.post(postsUrl(familyId), buildPostFormData(data, thumbnail))
        return res.data
    },

    update: async (familyId: number, postId: number, data: FamilyPostReq, thumbnail?: File | null): Promise<ApiResponse<FamilyPostRes>> => {
        const res = await api.put(`${postsUrl(familyId)}/${postId}`, buildPostFormData(data, thumbnail))
        return res.data
    },

    /** Ảnh hoặc video chèn trong nội dung; trả về đường dẫn cố định. */
    uploadMedia: async (familyId: number, file: File): Promise<string> => {
        const formData = new FormData()
        formData.append("file", file)
        // Video lớn tải lâu hơn thời gian chờ mặc định
        const res = await api.post<ApiResponse<string>>(`${postsUrl(familyId)}/media`, formData, { timeout: 300_000 })
        return res.data.data!
    },

    delete: async (familyId: number, postId: number): Promise<ApiResponse<void>> => {
        const res = await api.delete(`${postsUrl(familyId)}/${postId}`)
        return res.data
    },
}

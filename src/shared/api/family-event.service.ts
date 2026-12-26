import api from "@/shared/api/http-client"
import type { ApiResponse } from "@/shared/types/api-response.types"
import type { PageParamsEvents, PageResponse } from "@/shared/types/page-response.types"
import type {
    FamilyEventReq,
    FamilyEventRes,
    UpdateFamilyEventReq
} from "@/shared/types/family/family-event.types"

export const familyEventService = {
    createEvent: async (
        familyId: number,
        data: FamilyEventReq
    ): Promise<ApiResponse<FamilyEventRes>> => {
        const res = await api.post<ApiResponse<FamilyEventRes>>(`/family-events/family/${familyId}`, data)
        return res.data
    },

    updateEvent: async (
        familyId: number,
        eventId: number,
        data: UpdateFamilyEventReq
    ): Promise<ApiResponse<FamilyEventRes>> => {
        const res = await api.put<ApiResponse<FamilyEventRes>>(
            `/family-events/family/${familyId}/${eventId}`,
            data
        )
        return res.data
    },

    deleteEvent: async (
        familyId: number,
        eventId: number
    ): Promise<ApiResponse<void>> => {
        const res = await api.delete<ApiResponse<void>>(
            `/family-events/family/${familyId}/${eventId}`
        )
        return res.data
    },

    getEventsByFamily: async (
        familyId: number,
        params?: PageParamsEvents
    ): Promise<ApiResponse<PageResponse<FamilyEventRes>>> => {
        const res = await api.get<ApiResponse<PageResponse<FamilyEventRes>>>(
            `/family-events/family/${familyId}`,
            { params }
        )
        return res.data
    },

    getEventById: async (
        eventId: number
    ): Promise<ApiResponse<FamilyEventRes>> => {
        const res = await api.get<ApiResponse<FamilyEventRes>>(`/family-events/${eventId}`)
        return res.data
    }
}

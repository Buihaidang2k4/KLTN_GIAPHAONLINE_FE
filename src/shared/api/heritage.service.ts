import api from '@/shared/api/http-client'
import type { ApiResponse } from '@/shared/types/api-response.types'
import type { PageResponse } from '@/shared/types/page-response.types'
import type {
    FundSummary, FundTransaction, FundTransactionReq, Grave, GraveFilter, GraveMarker, GraveOptions, GraveReq,
    KinshipPerson, KinshipRes,
} from '@/shared/types/family/heritage.types'
import type { FundType } from '@/shared/constants/type.constants'

const base = (familyId: number) => `/families/${familyId}`

export const heritageService = {
    kinshipPeople: async (familyId: number) =>
        (await api.get<ApiResponse<KinshipPerson[]>>(`${base(familyId)}/kinship/people`)).data.data,

    kinship: async (familyId: number, fromId: number, toId: number) =>
        (await api.get<ApiResponse<KinshipRes>>(`${base(familyId)}/kinship`, { params: { fromId, toId } })).data.data,

    fundSummary: async (familyId: number) =>
        (await api.get<ApiResponse<FundSummary>>(`${base(familyId)}/fund/summary`)).data.data,

    fundEntries: async (familyId: number, page: number, fundType?: FundType) =>
        (await api.get<ApiResponse<PageResponse<FundTransaction>>>(`${base(familyId)}/fund`, {
            params: { page, size: 10, sort: 'entryDate,desc', fundType },
        })).data.data,

    saveFundEntry: (familyId: number, req: FundTransactionReq, entryId?: number) =>
        entryId
            ? api.put(`${base(familyId)}/fund/${entryId}`, req)
            : api.post(`${base(familyId)}/fund`, req),

    deleteFundEntry: (familyId: number, entryId: number) => api.delete(`${base(familyId)}/fund/${entryId}`),

    graves: async (familyId: number, filter: GraveFilter, page: number, size: number, sort: string) =>
        (await api.get<ApiResponse<PageResponse<Grave>>>(`${base(familyId)}/graves`, {
            params: { ...filter, page, size, sort },
        })).data.data,

    graveMarkers: async (familyId: number, filter: GraveFilter) =>
        (await api.get<ApiResponse<GraveMarker[]>>(`${base(familyId)}/graves/markers`, { params: filter })).data.data,

    graveOptions: async (familyId: number) =>
        (await api.get<ApiResponse<GraveOptions>>(`${base(familyId)}/graves/options`)).data.data,

    deleteGrave: (familyId: number, personId: number) => api.delete(`${base(familyId)}/graves/${personId}`),

    saveGrave: async (familyId: number, personId: number, req: GraveReq) =>
        (await api.put<ApiResponse<Grave>>(`${base(familyId)}/graves/${personId}`, req)).data.data,

    uploadGraveImage: async (familyId: number, personId: number, image: File) => {
        const form = new FormData()
        form.append('image', image)
        return (await api.post<ApiResponse<Grave>>(`${base(familyId)}/graves/${personId}/image`, form, {
            headers: { 'Content-Type': 'multipart/form-data' },
        })).data.data
    },
}

import api from '@/shared/api/http-client'
import type { ApiResponse } from '@/shared/types/api-response.types'
import type { FamilyTreeNodeRes } from '@/shared/types/family/family-tree.types'

export interface TrashItem { id: number; personId: number; fullName: string; deletedAt: string; purgeAt: string }
export interface ShareLink { id: number; token: string; createdAt: string; expiresAt: string }
export interface PersonPhoto { id: number; url: string; caption?: string; canDelete: boolean }
export interface MemorialMessage { id: number; authorName: string; message?: string; incense: boolean; createdAt: string; canDelete: boolean }
export interface Memorial { incenseCount: number; messages: MemorialMessage[] }
export interface Proposal {
    id: number; personId: number; personName: string; authorName: string; note?: string
    changes: Record<string, string>; createdAt: string
}
export interface ImportRow {
    ref: string; fullName: string; gender?: number; birthDate?: string; deathDate?: string
    fatherRef?: string; motherRef?: string; spouseRef?: string
}

const data = async <T>(request: Promise<{ data: ApiResponse<T> }>) => (await request).data.data as T
const tree = '/family-tree'

export const treeExtraService = {
    trash: (categoryId: number) => data<TrashItem[]>(api.get(`${tree}/categories/${categoryId}/trash`)),
    restore: (trashId: number) => data<number>(api.post(`${tree}/trash/${trashId}/restore`)),
    orderChildren: (parentId: number, childIds: number[]) => data<void>(api.put(`${tree}/persons/${parentId}/child-order`, childIds)),
    importPeople: (categoryId: number, rows: ImportRow[]) => data<number>(api.post(`${tree}/categories/${categoryId}/import`, rows)),
    qr: async (personId: number) => (await api.get(`${tree}/persons/${personId}/qr`, { responseType: 'blob' })).data as Blob,

    shares: (categoryId: number) => data<ShareLink[]>(api.get(`${tree}/categories/${categoryId}/shares`)),
    createShare: (categoryId: number, days: number) =>
        data<ShareLink>(api.post(`${tree}/categories/${categoryId}/shares`, null, { params: { days } })),
    revokeShare: (shareId: number) => data<void>(api.delete(`${tree}/shares/${shareId}`)),
    publicTree: (token: string) =>
        data<{ familyName: string; people: FamilyTreeNodeRes[] }>(api.get(`/public-tree/${encodeURIComponent(token)}`)),

    photos: (personId: number) => data<PersonPhoto[]>(api.get(`${tree}/persons/${personId}/photos`)),
    addPhoto: (personId: number, file: File, caption: string) => {
        const form = new FormData()
        form.append('file', file)
        form.append('caption', caption)
        return data<void>(api.post(`${tree}/persons/${personId}/photos`, form))
    },
    deletePhoto: (id: number) => data<void>(api.delete(`${tree}/photos/${id}`)),

    memorial: (personId: number) => data<Memorial>(api.get(`${tree}/persons/${personId}/memorial`)),
    addMemorial: (personId: number, message: string, incense: boolean) =>
        data<void>(api.post(`${tree}/persons/${personId}/memorial`, { message, incense })),
    deleteMemorial: (id: number) => data<void>(api.delete(`${tree}/memorial/${id}`)),

    propose: (personId: number, changes: Record<string, string>, note: string) =>
        data<void>(api.post(`${tree}/persons/${personId}/proposals`, { changes, note })),
    proposals: (categoryId: number) => data<Proposal[]>(api.get(`${tree}/categories/${categoryId}/proposals`)),
    review: (id: number, approve: boolean) => data<void>(api.put(`${tree}/proposals/${id}`, null, { params: { approve } })),
}

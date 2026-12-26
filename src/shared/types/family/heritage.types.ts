import type { FundType } from '@/shared/constants/type.constants'

export interface KinshipPerson {
    personId: number
    fullName: string
    generation: number | null
    gender: number | null
    birthDate: string | null
    deathDate: string | null
    lifeStatus: number | null
    originPlace: string | null
    fatherId: number | null
    motherId: number | null
    avatarUrl: string | null
}

export interface KinshipRes {
    fromName: string
    toName: string
    fromCallsTo: string | null
    toCallsFrom: string | null
    commonAncestor: string | null
}

export interface FundTransactionReq {
    fundType: FundType
    amount: number
    personName: string
    content: string
    entryDate: string
}

export interface FundTransaction extends FundTransactionReq {
    fundTransactionId: number
}

export interface FundSummary {
    totalIncome: number
    totalExpense: number
    balance: number
    contributors: { name: string; total: number }[]
    canManage: boolean
}

export interface Grave {
    personId: number
    fullName: string
    generation: number | null
    deathDate: string | null
    /** Ngày giỗ âm lịch dạng ngày/tháng. */
    memorialDate: string | null
    location: string | null
    latitude: number | null
    longitude: number | null
    imageUrl: string | null
}

export interface GraveFilter {
    keyword?: string
    generation?: number
    /** true: đã ghim trên bản đồ; false: chưa ghim; bỏ trống: tất cả. */
    pinned?: boolean
}

export interface GraveMarker {
    personId: number
    fullName: string
    latitude: number
    longitude: number
}

export interface GraveCandidate {
    personId: number
    fullName: string
    generation: number | null
}

export interface GraveOptions {
    canEdit: boolean
    generations: number[]
    candidates: GraveCandidate[]
}

export interface GraveReq {
    latitude: number | null
    longitude: number | null
    location: string
}

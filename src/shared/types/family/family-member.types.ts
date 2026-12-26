import type { FamilyMemberStatus as FamilyMemberStatusValue } from '@/shared/constants/type.constants'

export interface FamilyMember {
    id: number
    name: string
    email: string
    role: 'Chủ nhà' | 'Thành viên'
    avatar: string
    status: FamilyMemberStatusValue}

export interface FamilyMemberRes {
    familyId: number;
    accountId: number;
    fullName: string;
    email: string;
    roleName: string;
    status: FamilyMemberStatusValue;
    joinedAt: string;
    removedAt: string | null;
    createdAt: string;
    updatedAt: string;
}

export type FamilyMemberRoleType = 'FAMILY_ADMIN' | 'FAMILY_VIEWER' | 'FAMILY_EDITOR';

export interface UpdateFamilyMemberRoleReq {
    roleName: FamilyMemberRoleType
}
import type { AccountStatus } from '@/shared/constants/type.constants'
import type { FamilyRes } from "@/shared/types/auth/auth.types";
import type { RoleRes } from "@/shared/types/auth/auth.types";

export interface AccountDetailsRes {
    accountId: number;
    email: string;
    fullName: string;
    phoneNumber: string;
    avatarPath: string | null;
    avatarUrl: string | null;
    accountStatus: number;
    lockReason: string | null;
    lockedAt: string | null;
    createdAt: string;
    updatedAt: string;

    roles: RoleRes[];
    families: FamilyRes[];
}

export type { AccountStatus } from '@/shared/constants/type.constants'

export interface AccountRes {
    accountId: number;
    email: string;
    phoneNumber: string;
    fullName: string;
    avatarPath: string | null;
    avatarUrl: string | null;
    accountStatus: AccountStatus;
    lockReason: string | null;
    lockedAt: string | null;
    createdAt: string;
    updatedAt: string;
    roles: RoleRes[];
}

export interface CreateAccountReq {
    roleEnums: string;
    fullName: string;
    email: string;
    phoneNumber: string,
    familyName: string,
    password: string,
    rePassword: string
}

export interface ChangePasswordAccountReq {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
}

export interface ChangeStatusLockReq {
    accountStatus: number;
    lockReason: string | null;
}

export interface UpdateAccountReq {
    fullName: string
    phoneNumber: string
}
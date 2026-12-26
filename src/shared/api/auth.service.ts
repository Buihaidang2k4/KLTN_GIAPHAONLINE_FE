import type { LoginReq, LoginRes, RegisterByInvitationReq, RegisterReq, RegisterRes, ResetPasswordReq } from "@/shared/types/auth/auth.types";
import type { AccountDetailsRes } from "@/shared/types/account/account.types";
import api from "@/shared/api/http-client";

import type { ApiResponse } from "@/shared/types/api-response.types";
import { apiRefresh } from "@/shared/api/refresh-client";
import type { } from "vue";


export const authService = {
    login: async (data: LoginReq): Promise<ApiResponse<LoginRes>> => {
        const res = await api.post<ApiResponse<LoginRes>>('/auth/login', data);
        return res.data;
    },

    getMyInfo: async (): Promise<ApiResponse<AccountDetailsRes>> => {
        const res = await api.get<ApiResponse<AccountDetailsRes>>('/accounts/me');
        return res.data;
    },

    register: async (data: RegisterReq): Promise<ApiResponse<RegisterRes>> => {
        const res = await api.post<ApiResponse<RegisterRes>>('/auth/register', data);
        return res.data;
    },

    registerByInvitation: async (token: string, data: RegisterByInvitationReq): Promise<ApiResponse<void>> => {
        const res = await api.post<ApiResponse<void>>(`/auth/register-by-invitation/${token}`, data);
        return res.data;
    },

    refreshToken: async (): Promise<ApiResponse<void>> => {
        const res = await apiRefresh.post<ApiResponse<void>>('/auth/refresh-token');
        return res.data;
    },

    logout: async (): Promise<ApiResponse<void>> => {
        const res = await api.post<ApiResponse<void>>('/auth/logout');
        return res.data;
    },

    verifyAccount: async (token: string): Promise<ApiResponse<void>> => {
        const res = await api.post<ApiResponse<void>>(`/auth/verify-account/${token}`);
        return res.data;
    },

    reSendTokenVerify: async (email: string): Promise<ApiResponse<void>> => {
        const res = await api.post<ApiResponse<void>>(`/auth/resend-verification/${email}`);
        return res.data;
    },


    resetPassword: async (data: ResetPasswordReq): Promise<ApiResponse<void>> => {
        const res = await api.post<ApiResponse<void>>(`/auth/reset-password`, data)
        return res.data;
    },

}
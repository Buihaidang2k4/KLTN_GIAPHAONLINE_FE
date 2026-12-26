import axios from "axios";
import { currentLocale, t } from '@/shared/i18n'
import { authService } from "@/shared/api/auth.service";
import { notify } from "@/shared/utils/notify";

const PUBLIC_PATHS = new Set([
    "/",
    "/articles",
    "/login",
    "/register",
    "/forgot-password",
    "/verify-account",
    "/verify-account-forgot",
    "/reset-password",
    "/403",
]);

const isPublicPath = (pathname: string) => {
    if (PUBLIC_PATHS.has(pathname)) return true;
    return (
        pathname.startsWith("/articles/") ||
        pathname.startsWith("/share/") ||
        pathname.startsWith("/register-by-invitation/")
    );
};

// Backend thu hồi refresh token cũ sau mỗi lần dùng, nên các request cùng bị 401
// phải chờ chung một lần làm mới thay vì mỗi request tự gọi một lần.
let pendingRefresh: Promise<unknown> | null = null
const refreshOnce = () =>
    (pendingRefresh ??= authService.refreshToken().finally(() => {
        pendingRefresh = null
    }))

// instance api base 
const api = axios.create({
    baseURL: '/api',
    withCredentials: true,
    timeout: 15000
})

api.interceptors.request.use(
    (config) => {
        config.headers['Accept-Language'] = currentLocale()
        return config
    },
    (error) => Promise.reject(error)
)

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const orginalRequest = error.config;
        const status = error.response?.status;

        if (!orginalRequest._retry && error.response?.status === 401) {
            orginalRequest._retry = true;

            // Bỏ qua interceptor cho chính các request auth như login, refresh-token
            if (orginalRequest.url?.includes('/auth/login') || orginalRequest.url?.includes('/auth/refresh-token')) {
                return Promise.reject(error);
            }

            try {
                await refreshOnce();
                return api(orginalRequest);
            } catch (refreshErr) {
                if (!isPublicPath(window.location.pathname)) {
                    window.location.href = '/login';
                }
                return Promise.reject(refreshErr);
            }
        }

        // Cho phép request tắt toast bằng config._silentError = true
        const silent = orginalRequest?._silentError;

        if (status === 403 && !silent) {
            notify.error(t('httpClient.accessDenied'), t('httpClient.youDoNotHavePermission'));
        }

        if (status >= 500 && !silent) {
            notify.error(t('httpClient.systemError'), t('httpClient.theServerIsUnderMaintenance'));
        }

        if (error.code === "ERR_NETWORK" && !silent) {
            notify.error(t('httpClient.connectionError'), t('httpClient.pleaseCheckYourInternetConnection'));
        }

        return Promise.reject(error);
    }
)

export default api;
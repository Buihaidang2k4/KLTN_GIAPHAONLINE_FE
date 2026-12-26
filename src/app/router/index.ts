import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";
import adminRoutes from "./admin.routes";
import authRoutes from "./auth.routes";
import publicRoutes from "./public.routes";
import userRoutes from "./user.routes";
import { profileQueryOptions } from "@/entities/user/api/useProfileQuery";
import { queryClient } from "@/shared/lib/queryClient";
import type { AccountDetailsRes } from "@/shared/types/account/account.types";
import { hasAnyPermission } from "@/entities/user/model/auth.permission.helper";
import { roleService } from "@/shared/api/role.service";
import { ACCOUNT_STATUS } from '@/shared/constants/type.constants'

const isPublicRoute = (to: { matched: { meta: Record<string, unknown> }[] }) =>
    to.matched.some((record) => record.meta.public === true)

// router
const routes: RouteRecordRaw[] = [
    ...publicRoutes,
    ...(authRoutes || []),
    ...(userRoutes || []),
    ...(adminRoutes || []),
    {
        path: "/403",
        name: "Forbidden",
        component: () => import("@/pages/error/ui/ForbiddenPage.vue"),
    },
    {
        path: "/:pathMatch(.*)*",
        name: "NotFound",
        component: () => import("@/pages/error/ui/NotFound.vue"),
    },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior(to, _from, savedPosition) {
        // nếu có savedPosition thì trả về savedPosition
        if (savedPosition) {
            return savedPosition;
        }
        if (to.hash) {
            return { el: to.hash }
        }

        // nếu không có savedPosition thì trả về top: 0
        return {
            top: 0,
            behavior: 'smooth'
        }
    }
})

/**
 * Tài khoản đang đăng nhập. Trang công khai chỉ đọc cache để không gọi API thừa;
 * các trang còn lại tải (hoặc tải lại khi cache đã bị invalidate).
 */
const loadCurrentAccount = async (isPublic: boolean): Promise<AccountDetailsRes | null> => {
    if (isPublic) {
        return queryClient.getQueryData<AccountDetailsRes>(profileQueryOptions.queryKey) ?? null;
    }
    try {
        return (await queryClient.fetchQuery(profileQueryOptions)) ?? null;
    } catch {
        return null;
    }
};

/** Chặn truy cập theo đăng nhập, trạng thái tài khoản, vai trò hệ thống và quyền của route. */
router.beforeEach(async (to, _from, next) => {
    const isGuestOnly = !!to.meta.guestOnly;
    const requiresAuth = !!to.meta.requiresAuth;
    const requiresActiveAccount = !!to.meta.requiresActiveAccount;
    const requiresSystemRole = !!to.meta.requiresSystemRole;
    const requiredPermissions = to.meta.permissions as string[] | undefined;

    const currentAccount = await loadCurrentAccount(isPublicRoute(to));
    const isLoggedIn = !!currentAccount;
    const isActive = currentAccount?.accountStatus === ACCOUNT_STATUS.ACTIVE;

    if (isGuestOnly && isLoggedIn) {
        // Inactive accounts must verify first — don't bounce them to family
        if (!isActive) return next("/verify-account");
        return next("/family/dashboard");
    }

    if (requiresAuth && !isLoggedIn) {
        return next({
            path: "/login",
            query: { redirect: to.fullPath },
        });
    }

    // Allow inactive users onto verify-account; block other active-only routes
    if (requiresActiveAccount && isLoggedIn && !isActive) {
        if (to.path === "/verify-account") return next();
        return next("/verify-account");
    }

    if (requiresSystemRole && isLoggedIn) {
        try {
            const res = await roleService.isSystemAccount();
            if (res.data !== true) return next("/403");
        } catch {
            return next("/403");
        }
    }

    if (requiredPermissions?.length) {
        const allowed = hasAnyPermission(currentAccount, requiredPermissions);
        if (!allowed) {
            return next("/403");
        }
    }

    return next();
}
)

export default router
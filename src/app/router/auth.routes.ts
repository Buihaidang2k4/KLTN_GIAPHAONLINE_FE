
export default [
    {
        path: "/login",
        name: "Login",
        component: () => import("@/pages/auth/ui/LoginPage.vue"),
        meta: { guestOnly: true }
    },
    {
        path: "/register",
        name: "Register",
        component: () => import("@/pages/auth/ui/RegisterPage.vue"),
        meta: { guestOnly: true }
    },
    {
        path: "/forgot-password",
        name: "ForgotPassword",
        component: () => import("@/pages/auth/ui/ForgotPasswordPage.vue"),
        meta: { guestOnly: true }
    },
    {
        path: "/verify-account",
        name: "VerifyAccount",
        component: () => import("@/pages/auth/ui/VerifyAccountPage.vue"),
    },
    {
        path: "/verify-account-forgot",
        redirect: "/forgot-password",
    },
    {
        path: "/reset-password",
        redirect: "/forgot-password",
    },
    {
        path: "/register-by-invitation/:token",
        name: "RegisterByInvitation",
        component: () => import("@/pages/auth/ui/RegisterForInvitationPage.vue"),
        meta: { guestOnly: true }
    }
]
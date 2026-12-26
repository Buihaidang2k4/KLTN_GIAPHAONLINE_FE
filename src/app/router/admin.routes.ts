import SystemLayout from "@/widgets/system-layout/ui/SystemLayout.vue";

export default [
    {
        path: "/system",
        component: SystemLayout,
        meta: { requiresAuth: true, requiresActiveAccount: true, requiresSystemRole: true },
        children: [
            {
                path: "",
                name: "SystemDashboard",
                component: () => import("@/pages/system/ui/SystemDashboard.vue"),
            },
            {
                path: "accounts",
                name: "Accounts",
                component: () => import("@/pages/system/ui/DashboardAccounts.vue"),
            },
            {
                path: "subscriptions",
                name: "Subscriptions",
                component: () => import("@/pages/system/ui/DashboardSubscriptions.vue"),
            },
            {
                path: "transactions",
                name: "Transactions",
                component: () => import("@/pages/system/ui/DashboardTransactions.vue"),
            },
            {
                path: "articles",
                name: "Posts",
                component: () => import("@/pages/system/ui/DashboardArticles.vue"),
            },
            {
                path: "categories",
                name: "Categories",
                component: () => import("@/pages/system/ui/DashboardCategories.vue"),
            },
            // {
            //     path: "web-config",
            //     name: "WebConfig",
            //     component: () => import("@/pages/system/ui/DashboardWebConfig.vue"),
            // },
            {
                path: "roles",
                name: "Roles",
                component: () => import("@/pages/system/ui/DashboardRoles.vue"),
            },
            {
                path: "permissions",
                name: "Permissions",
                component: () => import("@/pages/system/ui/DashboardPermissions.vue"),
            },
            {
                path: "feedbacks",
                name: "Feedbacks",
                component: () => import("@/pages/system/ui/DashboardFeedbacks.vue"),
            },

        ]
    },
]
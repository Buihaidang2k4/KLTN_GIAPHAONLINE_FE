import UserLayout from "@/widgets/family-layout/ui/UserLayout.vue";

export default [
    {
        path: "/family/tree-chart",
        name: "FamilyChart",
        component: () => import("@/pages/family/ui/FamilyChartViewer.vue"),
        meta: { requiresAuth: true, requiresActiveAccount: true },
    },
    {
        path: "/family",
        component: UserLayout,
        redirect: "/family/dashboard",
        meta: { requiresAuth: true, requiresActiveAccount: true },
        children: [
            {
                path: "dashboard",
                name: "FamilyDashboard",
                component: () => import("@/pages/family/ui/FamilyDashboardPage.vue"),
            },
            {
                path: "trees",
                name: "FamilyList",
                component: () => import("@/pages/family/ui/FamilyTreeContainerPage.vue"),
            },
            {
                path: "feedback",
                name: "FamilyFeedback",
                component: () => import("@/pages/family/ui/FamilyFeedbackPage.vue"),
            },
            {
                path: "events",
                name: "FamilyEvents",
                component: () => import("@/pages/family/ui/FamilyEventsPage.vue"),
            },
            {
                path: "post-categories",
                name: "FamilyPostCategory",
                component: () => import("@/pages/family/ui/FamilyPostCategoryPage.vue"),
            },
            {
                path: "albums",
                name: "FamilyAlbum",
                component: () => import("@/pages/family/ui/FamilyAlbumsPage.vue"),
            },
            {
                path: "posts",
                name: "FamilyPost",
                component: () => import("@/pages/family/ui/FamilyPostsPage.vue"),
            },
            {
                path: "posts/editor/:postId(\\d+)?",
                name: "FamilyPostEditor",
                component: () => import("@/pages/family/ui/FamilyPostEditorPage.vue"),
            },
            {
                path: "news",
                name: "FamilyNews",
                component: () => import("@/pages/family/ui/FamilyNewsPage.vue"),
            },
            {
                path: "news/:postId(\\d+)",
                name: "FamilyNewsDetail",
                component: () => import("@/pages/family/ui/FamilyNewsDetailPage.vue"),
            },
            {
                path: "settings",
                name: "FamilySetting",
                component: () => import("@/pages/family/ui/FamilySettingPage.vue"),
            },
            {
                path: "invitations",
                name: "FamilyManageInvitation",
                component: () => import("@/pages/family/ui/FamilyManageInvitationPage.vue"),
            },
            {
                path: "achievements",
                name: "FamilyAchievements",
                component: () => import("@/pages/family/ui/FamilyAchievementsPage.vue"),
            },
            {
                path: "kinship",
                name: "FamilyKinship",
                component: () => import("@/pages/family/ui/FamilyKinshipPage.vue"),
            },
            {
                path: "fund",
                name: "FamilyFund",
                component: () => import("@/pages/family/ui/FamilyFundPage.vue"),
            },
            {
                path: "graves",
                name: "FamilyGraves",
                component: () => import("@/pages/family/ui/FamilyGravesPage.vue"),
            },
            {
                path: "customs",
                name: "FamilyCustoms",
                component: () => import("@/pages/family/ui/FamilyCustomsPage.vue"),
            },
            {
                path: "members",
                name: "FamilyManage",
                component: () => import("@/pages/family/ui/FamilyManageMembersPage.vue")
            },
            {
                path: "account",
                name: "FamilyAccount",
                component: () => import("@/pages/family/ui/FamilyAccountsPage.vue")
            },
            {
                path: "activity",
                name: "FamilyAuditHistory",
                component: () => import("@/pages/family/ui/FamilyAuditHistoryPage.vue")
            },
            {
                path: "plans",
                name: "FamilyService",
                component: () => import("@/pages/family/ui/FamilyServicePage.vue")
            },
            {
                path: "plans/:planId/checkout",
                name: "FamilyPaymentDetails",
                component: () => import("@/pages/family/ui/FamilyPaymentDetailsPage.vue")
            },
            {
                path: "payments/result",
                name: "FamilyPaymentResult",
                component: () => import("@/pages/family/ui/FamilyPaymentResult.vue")
            },

            {
                path: "payments",
                name: "FamilyPaymentHistory",
                component: () => import("@/pages/family/ui/FamilyPaymentHistoryPage.vue")
            }

        ],
    },
]
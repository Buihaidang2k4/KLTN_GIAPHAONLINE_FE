import HomeLayout from "@/widgets/landing-layout/ui/HomeLayout.vue";

export default [
    {
        path: "/share/:token",
        name: "SharedTree",
        component: () => import("@/pages/share/ui/SharedTreePage.vue"),
        meta: { public: true },
    },
    {
        path: "/",
        component: HomeLayout,
        children: [
            {
                path: "",
                name: "Home",
                component: () => import("@/pages/landing/ui/HomePage.vue"),
                meta: { public: true }
            },

            {
                path: "articles",
                name: "HomePost",
                component: () => import("@/pages/landing/ui/HomePostPage.vue"),
                meta: { public: true }
            },
            {
                path: "articles/:slug",
                name: "HomePostDetails",
                component: () => import("@/pages/landing/ui/HomePostPageDetails.vue"),
                meta: { public: true }
            },
        ]
    },
]
import "vue-router";

declare module "vue-router" {
  interface RouteMeta {
    requiresAuth?: boolean;
    requiresActiveAccount?: boolean;
    requiresSystemRole?: boolean;
    guestOnly?: boolean;
    permissions?: string[];
  }
}

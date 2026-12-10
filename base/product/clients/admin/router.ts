import {
  createRouter,
  createWebHistory,
  type RouterHistory,
  type RouteRecordRaw,
} from "vue-router";
import { adminLinks } from "@saflib/base-links";
import { adminSectionRoutes } from "./sections.ts";
import PageNotFound from "@saflib/vue/components/PageNotFound.vue";
import { isDevelopmentDeployment } from "@saflib/vue/lib/wip-env";
import { scrollBehavior } from "@saflib/vue/lib/scroll-behavior";
import SentEmailsAsync from "@saflib/email-vue/pages/SentEmailsAsync.vue";
import UsersAsync from "@saflib/ory-kratos-vue/pages/UsersAsync.vue";
import BackupsAsync from "@saflib/ops-vue/pages/BackupsAsync.vue";
import DependenciesAsync from "@saflib/ops-vue/pages/DependenciesAsync.vue";
import SecurityScansAsync from "@saflib/ops-vue/pages/SecurityScansAsync.vue";
import OpsTokensAsync from "@saflib/ops-vue/pages/OpsTokensAsync.vue";
import AdminSupportTicketsAsync from "@saflib/support-vue/pages/AdminSupportTicketsAsync.vue";
import AdminSupportTicketAsync from "@saflib/support-vue/pages/AdminSupportTicketAsync.vue";
import HomeAsync from "./pages/home/HomeAsync.vue";

// BEGIN WORKFLOW AREA page-imports FOR vue/add-view
// END WORKFLOW AREA

const devObservabilityRoutes: RouteRecordRaw[] = isDevelopmentDeployment()
  ? [
      {
        path: adminLinks.emails.path,
        component: SentEmailsAsync,
      },
    ]
  : [];

export const createAdminRouter = (options?: {
  history?: RouterHistory;
}) => {
  const routes: RouteRecordRaw[] = [
    {
      path: adminLinks.home.path,
      component: HomeAsync,
    },
    {
      path: adminLinks.backups.path,
      component: BackupsAsync,
    },
    {
      path: adminLinks.opsDependencies.path,
      component: DependenciesAsync,
    },
    {
      path: adminLinks.scans.path,
      component: SecurityScansAsync,
    },
    {
      path: adminLinks.users.path,
      component: UsersAsync,
    },
    {
      path: adminLinks.support.path,
      component: AdminSupportTicketsAsync,
    },
    {
      path: adminLinks.supportTicket.path,
      component: AdminSupportTicketAsync,
    },
    ...devObservabilityRoutes,
    // System sections (Issues, Logs, Jobs, Metrics, Status): tabbed pages.
    ...adminSectionRoutes,
    {
      path: adminLinks.opsTokens.path,
      component: OpsTokensAsync,
    },
    // BEGIN WORKFLOW AREA page-routes FOR vue/add-view
    // END WORKFLOW AREA
    { path: "/:pathMatch(.*)*", component: PageNotFound },
  ];
  return createRouter({
    history: options?.history ?? createWebHistory("/"),
    routes,
    scrollBehavior,
  });
};

import AnalyticsExploreAsync from "#pages/AnalyticsExploreAsync.vue";
import { createRouter, createWebHistory } from "vue-router";
import OpsTokensAsync from "#pages/OpsTokensAsync.vue";
import LogsAsync from "#pages/LogsAsync.vue";
import IssuesAsync from "#pages/IssuesAsync.vue";
import AlertsAsync from "#pages/AlertsAsync.vue";
import OpsMetricsAsync from "#pages/OpsMetricsAsync.vue";
import DependenciesAsync from "#pages/DependenciesAsync.vue";
import SecurityScansAsync from "#pages/SecurityScansAsync.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/ops/tokens", component: OpsTokensAsync },
    { path: "/ops/logs", component: LogsAsync },
    { path: "/ops/issues", component: IssuesAsync },
    { path: "/ops/alerts", component: AlertsAsync },
    { path: "/ops/metrics", component: OpsMetricsAsync },
    { path: "/ops/dependencies", component: DependenciesAsync },
    { path: "/ops/security", component: SecurityScansAsync },
    { path: "/analytics", component: AnalyticsExploreAsync },
    { path: "/", redirect: "/ops/tokens" },
  ],
});

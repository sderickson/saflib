import type { Component } from "vue";
import AlertsAsync from "@saflib/ops-vue/pages/AlertsAsync.vue";
import BackupsAsync from "@saflib/ops-vue/pages/BackupsAsync.vue";
import DependenciesAsync from "@saflib/ops-vue/pages/DependenciesAsync.vue";
import HealthAsync from "@saflib/ops-vue/pages/HealthAsync.vue";
import IssuesAsync from "@saflib/ops-vue/pages/IssuesAsync.vue";
import LogsAsync from "@saflib/ops-vue/pages/LogsAsync.vue";
import OpsMetricsAsync from "@saflib/ops-vue/pages/OpsMetricsAsync.vue";
import SecurityScansAsync from "@saflib/ops-vue/pages/SecurityScansAsync.vue";
import type { OpsPagePath } from "./ops-table.ts";

/** A product's detail pages, in tab order: `/ops/<product>/<path>`. */
export const OPS_PAGES: { path: OpsPagePath; label: string; component: Component }[] = [
  { path: "health", label: "Health", component: HealthAsync },
  { path: "alerts", label: "Alerts", component: AlertsAsync },
  { path: "issues", label: "Issues", component: IssuesAsync },
  { path: "dependencies", label: "Dependencies", component: DependenciesAsync },
  { path: "scans", label: "Scans", component: SecurityScansAsync },
  { path: "backups", label: "Backups", component: BackupsAsync },
  { path: "logs", label: "Logs", component: LogsAsync },
  { path: "metrics", label: "Metrics", component: OpsMetricsAsync },
];

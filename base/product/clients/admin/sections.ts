import { adminLinks } from "@saflib/base-links";
import { adminSectionPaths } from "@saflib/vue/components/admin/admin-section-route";
import { adminSectionRoute } from "@saflib/vue/components/admin/admin-section-route";
import type { AdminSectionRouteTab } from "@saflib/vue/components/admin/admin-section-route";
import CronJobsAsync from "@saflib/cron-vue/pages/CronJobsAsync.vue";
import JobsAsync from "@saflib/jobs-vue/pages/JobsAsync.vue";
import AuditLogsAsync from "@saflib/audit-vue/pages/AuditLogsAsync.vue";
import AlertsAsync from "@saflib/ops-vue/pages/AlertsAsync.vue";
import BuildAsync from "@saflib/ops-vue/pages/BuildAsync.vue";
import DependenciesAsync from "@saflib/ops-vue/pages/DependenciesAsync.vue";
import DiagnosticsAsync from "@saflib/ops-vue/pages/DiagnosticsAsync.vue";
import HealthAsync from "@saflib/ops-vue/pages/HealthAsync.vue";
import IssuesAsync from "@saflib/ops-vue/pages/IssuesAsync.vue";
import LogsAsync from "@saflib/ops-vue/pages/LogsAsync.vue";
import OpsMetricsAsync from "@saflib/ops-vue/pages/OpsMetricsAsync.vue";
import SecurityScansAsync from "@saflib/ops-vue/pages/SecurityScansAsync.vue";
import ProcessMetricsAsync from "@saflib/ops-vue/pages/ProcessMetricsAsync.vue";
import AnalyticsExploreAsync from "@saflib/ops-vue/pages/AnalyticsExploreAsync.vue";
import AnalyticsTrendsAsync from "@saflib/ops-vue/pages/AnalyticsTrendsAsync.vue";
import { adminRepos } from "./repos.ts";

/**
 * The admin's sections (Analytics, and the System ones): each is one sidebar item whose pages are its
 * tabs. Pages keep their own paths, so links to them still work.
 */
export const adminSections = {
  analytics: {
    path: "/section/analytics",
    title: "Analytics",
    tabs: [
      { label: "Explore", path: adminLinks.analytics.path, component: AnalyticsExploreAsync },
      { label: "Trends", path: adminLinks.analyticsTrends.path, component: AnalyticsTrendsAsync },
    ],
  },
  issues: {
    path: "/section/issues",
    title: "Issues",
    tabs: [
      { label: "Issues", path: adminLinks.opsIssues.path, component: IssuesAsync },
      { label: "Alerts", path: adminLinks.opsAlerts.path, component: AlertsAsync },
    ],
  },
  logs: {
    path: "/section/logs",
    title: "Logs",
    tabs: [
      { label: "Server", path: adminLinks.opsLogs.path, component: LogsAsync },
      { label: "Audit", path: adminLinks.audit.path, component: AuditLogsAsync },
    ],
  },
  jobs: {
    path: "/section/jobs",
    title: "Jobs",
    tabs: [
      { label: "Queue", path: adminLinks.jobs.path, component: JobsAsync },
      { label: "Schedules", path: adminLinks.cronJobs.path, component: CronJobsAsync },
    ],
  },
  metrics: {
    path: "/section/metrics",
    title: "Metrics",
    tabs: [
      { label: "Prometheus", path: adminLinks.opsMetrics.path, component: OpsMetricsAsync },
      { label: "This process", path: adminLinks.opsMetricsProcess.path, component: ProcessMetricsAsync },
    ],
  },
  status: {
    path: "/section/status",
    title: "Status",
    tabs: [
      { label: "Health", path: adminLinks.statusHealth.path, component: HealthAsync },
      { label: "Dependencies", path: adminLinks.opsDependencies.path, component: DependenciesAsync },
      { label: "Security", path: adminLinks.statusSecurity.path, component: SecurityScansAsync },
      { label: "Build", path: adminLinks.statusBuild.path, component: BuildAsync, props: { repos: adminRepos } },
      {
        label: "Self-test",
        path: adminLinks.diagnostics.path,
        component: DiagnosticsAsync,
        props: {
          links: {
            issues: adminLinks.opsIssues.path,
            logs: adminLinks.opsLogs.path,
            jobs: adminLinks.jobs.path,
            audit: adminLinks.audit.path,
            alerts: adminLinks.opsAlerts.path,
            metrics: adminLinks.opsMetrics.path,
          },
        },
      },
    ],
  },
} satisfies Record<string, { path: string; title: string; tabs: AdminSectionRouteTab[] }>;

export const adminSectionRoutes = Object.values(adminSections).map((s) => adminSectionRoute(s));

/** Paths a section's sidebar item lights up for. */
export const sectionMatch = (key: keyof typeof adminSections) => adminSectionPaths(adminSections[key].tabs);

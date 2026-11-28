**@saflib/ops-vue**

---

# Components

## Components

| Component                     | Description                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [BuildChip](BuildChip.md)     | Which build is running: the deployment ("prod", "dev", or its name) and the product's commit, linking to that commit; the tooltip adds saflib's commit. Put it in the admin layout's app bar so anyone looking at the admin knows what's deployed. Commit info comes from the build (`getGitHashes`), so it reads "unknown" in a dev server that wasn't built with it.                                                        |
| [HealthPill](HealthPill.md)   | The admin top bar's health summary: "All clear" in green, or how many things need attention (yellow; red when any is bad), from the same digest as `OpsOverview`. Put it in the admin layout's app bar so problems show from any page, and point `to` at the page with `OpsOverview` so a click explains it. Renders nothing until the digest loads.                                                                          |
| [OpsOverview](OpsOverview.md) | The admin home page's content: one list of what needs attention, a status row per area (green, yellow, red, or a neutral to-do; products add their own through tile providers on the server), the slowest and least available endpoints, and the last 24 hours as sparklines. Answers "is everything ok, and if not, where do I look?", so each row links to its detail page via `links`. Mount it as the admin's home route. |
| [TrafficChip](TrafficChip.md) | A small traffic gauge for the admin top bar: user-facing requests per minute over the last hour (from Prometheus), or this process's total since it started when Prometheus isn't configured. A tooltip says which. Pairs with `HealthPill`; hide it on narrow screens (`class="d-none d-md-flex"`).                                                                                                                          |

## Pages

| Component                                         | Description                                                                                                                                                               |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [AlertsAsync](AlertsAsync.md)                     | Alertmanager's alerts: firing now, or the last 7 days (`?view=recent`). Acknowledge one, or resolve by hand one Alertmanager never will (such as from a replaced host).   |
| [AnalyticsExploreAsync](AnalyticsExploreAsync.md) | Read-only SQL over the logs database (product events, request summaries), for questions the other pages don't answer. Never the application database.                     |
| [AnalyticsTrendsAsync](AnalyticsTrendsAsync.md)   | Product events over time: counts by event name, as sparklines over a chosen number of days.                                                                               |
| [BackupsAsync](BackupsAsync.md)                   | Backup runs for every database on a calendar, with each run's checks, size and read-back verification, and the retention policy.                                          |
| [BuildAsync](BuildAsync.md)                       | Deploy history: each release's build, and what changed since the previous one (compare links).                                                                            |
| [DependenciesAsync](DependenciesAsync.md)         | Outdated packages (with changelog and release-note links) and known vulnerabilities, including the base image's Debian packages that have a fix.                          |
| [DiagnosticsAsync](DiagnosticsAsync.md)           | Self-test for the observability pipeline: probes raise a test error, a failing job and an audit event, then check each arrives where it should, without notifying anyone. |
| [HealthAsync](HealthAsync.md)                     | Every registered health check's latest result, rechecked on demand.                                                                                                       |
| [IssuesAsync](IssuesAsync.md)                     | Reported errors grouped into issues: open, resolved or ignored. Expand one for its occurrences; resolve, ignore or reopen one or many.                                    |
| [LogsAsync](LogsAsync.md)                         | Server logs grouped by what produced them (a request, job, cron tick or process); filter to one user or one job.                                                          |
| [OpsMetricsAsync](OpsMetricsAsync.md)             | PromQL explorer over Prometheus: presets for traffic, availability, latency, database queries and host and process resources, a 1h–7d range, a graph and a table.         |
| [OpsTokensAsync](OpsTokensAsync.md)               | Ops API tokens (machine credentials for agents): create one with scopes and an expiry, list active or all, and revoke.                                                    |
| [ProcessMetricsAsync](ProcessMetricsAsync.md)     | This process's own metrics, as its `/metrics` registry has them (counters, gauges and histogram buckets), available without Prometheus.                                   |

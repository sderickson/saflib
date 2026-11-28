[**@saflib/ops-vue**](../index.md)

---

# index

## Interfaces

| Interface                                    | Description                                                         |
| -------------------------------------------- | ------------------------------------------------------------------- |
| [BuildCommit](interfaces/BuildCommit.md)     | -                                                                   |
| [BuildRepoUrls](interfaces/BuildRepoUrls.md) | Where each repo's commits live, e.g. `https://github.com/acme/app`. |

## Type Aliases

| Type Alias                               | Description |
| ---------------------------------------- | ----------- |
| [StatusTone](type-aliases/StatusTone.md) | -           |

## Variables

| Variable                                                           | Description |
| ------------------------------------------------------------------ | ----------- |
| [AlertsAsync](variables/AlertsAsync.md)                            | -           |
| [AlertsPage](variables/AlertsPage.md)                              | -           |
| [AnalyticsExploreAsync](variables/AnalyticsExploreAsync.md)        | -           |
| [AnalyticsTrendsAsync](variables/AnalyticsTrendsAsync.md)          | -           |
| [BackupsAsync](variables/BackupsAsync.md)                          | -           |
| [BuildAsync](variables/BuildAsync.md)                              | -           |
| [BuildChip](variables/BuildChip.md)                                | -           |
| [DEFAULT\_SAFLIB\_REPO\_URL](variables/DEFAULT_SAFLIB_REPO_URL.md) | -           |
| [DependenciesAsync](variables/DependenciesAsync.md)                | -           |
| [DiagnosticsAsync](variables/DiagnosticsAsync.md)                  | -           |
| [HealthAsync](variables/HealthAsync.md)                            | -           |
| [HealthPill](variables/HealthPill.md)                              | -           |
| [IssuesAsync](variables/IssuesAsync.md)                            | -           |
| [IssuesPage](variables/IssuesPage.md)                              | -           |
| [LogsAsync](variables/LogsAsync.md)                                | -           |
| [LogsPage](variables/LogsPage.md)                                  | -           |
| [OpsGraph](variables/OpsGraph.md)                                  | -           |
| [OpsMetricsAsync](variables/OpsMetricsAsync.md)                    | -           |
| [OpsOverview](variables/OpsOverview.md)                            | -           |
| [OpsTokensAsync](variables/OpsTokensAsync.md)                      | -           |
| [OpsTokensPage](variables/OpsTokensPage.md)                        | -           |
| [ProcessMetricsAsync](variables/ProcessMetricsAsync.md)            | -           |
| [StatusIcon](variables/StatusIcon.md)                              | -           |
| [TrafficChip](variables/TrafficChip.md)                            | -           |

## Functions

| Function                                              | Description                                                                                                                                                                                                                                                                                                             |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [configureOpsVue](functions/configureOpsVue.md)       | Point the ops pages at the product's API host. Defaults to `api` (`api.<domain>`); products whose API lives elsewhere (e.g. the hub, at `hub.<domain>`) call this once at startup, before any page renders.                                                                                                             |
| [getBuildCommits](functions/getBuildCommits.md)       | The commits this bundle was built from, with links where possible.                                                                                                                                                                                                                                                      |
| [getDeploymentLabel](functions/getDeploymentLabel.md) | "dev", "prod", or the raw deployment name.                                                                                                                                                                                                                                                                              |
| [useOpsAccess](functions/useOpsAccess.md)             | The signed-in user's admin access, from the product API (`GET /ops/access`), for nav chrome such as an "Admin" link. Takes the API subdomain explicitly because it runs in every SPA, not only admin. Only queries while `enabled` (e.g. once a Kratos session exists); otherwise, and on any error, reports no access. |
| [useOpsDigest](functions/useOpsDigest.md)             | The digest: health, deploys, issues, alerts, metrics since `since` (default 24h).                                                                                                                                                                                                                                       |

## References

### useAdminBadges

Re-exports [useAdminBadges](../composables/useAdminBadges/functions/useAdminBadges.md)

---

### useRefreshOpsAfterMutations

Re-exports [useRefreshOpsAfterMutations](../composables/useRefreshOpsAfterMutations/functions/useRefreshOpsAfterMutations.md)

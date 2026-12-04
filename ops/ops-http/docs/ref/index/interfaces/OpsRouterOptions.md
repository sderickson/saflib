[**@saflib/ops-http**](../../index.md)

---

# Interface: OpsRouterOptions

Options for [createOpsRouter](../functions/createOpsRouter.md): the ops database, health checks, and which optional features (logs, issues, metrics, backups, …) the product enables.

## Properties

### audit?

> `optional` **audit?**: [`OpsAuditSource`](OpsAuditSource.md)

The product's audit log, readable at `GET /ops/audit` (sign-ins, account
changes, admin actions) so an agent can spot unusual activity. See
`opsAuditSource` in `@saflib/audit-http`. Omitted: the endpoint 404s.

---

### backups?

> `optional` **backups?**: [`OpsBackupsConfig`](OpsBackupsConfig.md)

The app's own backups: which SQLite databases, the backups store (a
bucket of its own), and retention (days; keep it well under what the
product's terms allow for holding deleted data). Backups run daily, at
each deploy and by hand, are checked and read back, and show on Status.
Omitted: none, and a production Status tile says so.

---

### buildInfo?

> `optional` **buildInfo?**: `BuildInfo`

Build metadata override (tests); defaults to the image's `/etc/saf/build.json`.

---

### dbKey?

> `optional` **dbKey?**: `symbol`

Connection to the ops database; connects with `dbOptions` when omitted.

---

### dbOptions?

> `optional` **dbOptions?**: `DbOptions`

---

### dependencies?

> `optional` **dependencies?**: `false` \| \{ `acceptedAdvisories?`: [`AcceptedAdvisory`](AcceptedAdvisory.md)[]; `lockfilePath?`: `string`; \}

Daily dependency checks (OSV advisories, npm latest) of the image's
lockfile. On by default when a lockfile exists at
`SAF_LOCKFILE`/`/app/package-lock.json` (built images); `false` turns
them off. Tests pass a manifest and drive `runDependencyCheckOnce`.

`acceptedAdvisories` lists advisories the product lives with for now
(no upstream fix, unused code path): still reported, never actionable.
Give each a reason and, ideally, an `until` date to look again. They add
to `SAFLIB_ACCEPTED_ADVISORIES` (for packages saflib brings in).

---

### diagnosticProbes?

> `optional` **diagnosticProbes?**: [`DiagnosticProbe`](DiagnosticProbe.md)[]

Self-test probes beyond the ops API's own (client errors, server error,
warn log, slow request, test alert): e.g. a failing background job or an
audit event (see the jobs and audit packages' providers).

---

### digestTiles?

> `optional` **digestTiles?**: [`DigestTileProvider`](DigestTileProvider.md)[]

Status tiles for the admin Overview beyond the ops API's own: background
jobs, cron, audit log (see their packages' providers) and the product's
customer queues. A tile with tone `bad` counts toward needs_attention.

---

### healthChecks?

> `optional` **healthChecks?**: [`HealthCheck`](HealthCheck.md)[]

Health checks for `GET /ops/health`. A `process` check is always added;
products typically add `diskCheck` for their data volume and probes for
their databases.

---

### ingestTokenDir?

> `optional` **ingestTokenDir?**: `string`

Where to keep the ops tokens the platform's Alertmanager and log shipper
post with, one each with only its own scope (a folder in the app's data
volume). In production the router keeps them there, and `saf-deploy up`
hands them to the platform. Unset: no tokens are made, and they need
ones placed by hand.

---

### issuesDbKey?

> `optional` **issuesDbKey?**: `symbol`

The issues database (`@saflib/errors-db`). When omitted, the issue
endpoints respond 404.

---

### logsDbKey?

> `optional` **logsDbKey?**: `symbol`

The persisted logs database (`@saflib/node-log-db`). When omitted, the
log endpoints respond 404.

---

### metrics?

> `optional` **metrics?**: [`OpsMetricsConfig`](OpsMetricsConfig.md)

Metrics query proxy (`/ops/metrics/*`). Requires the host's
prom-label-proxy; when omitted, the metrics endpoints respond 404.

---

### mounts?

> `optional` **mounts?**: `GroupRouterMount`[]

The handler groups to mount; defaults to all of them. Route tests mount
one (see `test/slim-route-test.ts`).

---

### rateLimits?

> `optional` **rateLimits?**: [`OpsTokenResolverOptions`](OpsTokenResolverOptions.md)

Rate limit settings for ops-token requests.

---

### releaseInfo?

> `optional` **releaseInfo?**: `ReleaseInfo`

Release stamp override (tests); defaults to `/etc/saf/release/release.json`.

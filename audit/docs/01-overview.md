# Audit log

The audit packages record who did what to which resource, in an append-only,
hash-chained SQLite database that's sealed and shipped to a bucket over time.
The template wires all of it (`base/product/service/audit`), so a product
mostly decides **which routes to audit**.

| Package | Role |
| --- | --- |
| `@saflib/audit-db` | The `audit_event` table: each row's `row_hash` covers its contents and the previous row's hash (`prev_hash`), so edits or deletions break the chain |
| `@saflib/audit-http` | The recorder middleware and audit map, Kratos sign-in events, admin list routes, sealing, health check, Overview tile and Diagnostics probe |
| `@saflib/audit-rotator` | Seal the active database, ship it to an object store, prune old archives |
| `@saflib/audit-spec`, `@saflib/audit-sdk` | The admin list API and its TanStack Query hooks |
| `@saflib/audit-vue` | The admin Audit log page (filter by user; actors shown as people) |

## What gets recorded

- **HTTP routes in the product's audit map.** Routes aren't audited by default.
  The map (`service/audit/audit-map.ts`) keys `METHOD /route` to an
  `AuditMapEntry`: an `eventType`, a `resourceType`, and options:
  - `machineOnly`: record only when a machine credential (an ops token) makes
    the call, for reads an admin UI polls.
  - `failClosed`: the handler must append the audit row before responding,
    and the client gets 503 if that fails, even after the change committed.
    For changes that must never go unrecorded.
  - `outcomeOverride`, `alsoEmitFor` for unusual status codes or resources.

  The ops API brings its own entries (`opsAuditMap` from `@saflib/ops-http`):
  changes and SQL queries always, reads only for agents. When you add a route,
  the `openapi/add-route` workflow asks whether it belongs in the map.
- **Kratos actions**: sign-in, sign-up, recovery and settings changes,
  through `recordKratosAction` in the product's Kratos webhook handlers.
- **Diagnostics**: the self-test writes a test event to prove the pipeline
  works end to end.

Each row records the actor (a user, or a machine credential such as an ops
token), the event and resource, the outcome, the request id, and details.

## Keeping it

The active database grows until it's sealed: `sealAndShipAuditDb` closes the
chain, uploads the sealed file to its own bucket, emails a digest, and starts a
new database whose first row chains from it. `pruneSealedArchives` removes
local copies once shipped. The audit rotation health check fails when sealing
falls behind (26 hours), and the Overview's audit tile shows the same.

In the product template, the service's audit package wires this up: the
`auditSeal` cron job enqueues `sealAuditLogMaintenance` daily, and the admin
Audit log page can seal on demand. Configure it with:

- `AUDIT_ARCHIVE_S3_BUCKET` (an S3 bucket, such as a DigitalOcean Space) or
  `AUDIT_ARCHIVE_BUCKET` (GCS): a private bucket of its own. In development
  archives go to a folder on the audit package's data volume.
- `AUDIT_DIGEST_RECIPIENT` (optional): where each seal's digest is emailed, so
  a record of the chain lives outside the system.

Cron jobs start disabled, so turn on `auditSeal` on the admin Cron page once
the bucket is set.

## Reading it

- **People**: the admin Audit log page (Logs → Audit), filterable by user;
  user pages link to it.
- **Agents**: `GET /ops/audit` on the ops API (see the agent runbook).
- Sealed archives are plain SQLite files: download one and `ATTACH` it to
  query old events alongside current ones.

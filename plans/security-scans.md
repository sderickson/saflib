# Security scans in the admin

> **Living document.** Whoever works on this (human or agent) keeps the
> **Status** section and **Decisions log** current as work lands. If you pick
> this up cold, read Status first, then Design, then the next unchecked phase.

## Status

- **Phase:** 5 done: everything in saflib is built. Left: adoption.
- **Last updated:** 2026-11-29
- **Next action:** The first product is adopting it (its branch is lined
  up; deploy, token, a dispatched run). In general, a product adopts it: an `ops:report` token per product
  (CI secret `SAF_OPS_TOKEN_<PRODUCT>`), its `security/scans.json` and the
  platform's (from `base/`, with its real hosts, ports and ZAP rules), and the
  two scaffold workflows in place of its own scan CI. Then check the "Done
  when" list against a real week of reports.

| Phase | Description | State |
| ----- | ----------- | ----- |
| 1 | Scan reports: table, `POST`/`GET /ops/security-scans`, `ops:report` token scope | done |
| 2 | Reporter CLI, with Trivy and nmap parsers | done |
| 3 | Admin: Status → Security tab, Overview row, staleness alert through the notifier | done |
| 4 | ZAP, testssl and prod-canary parsers | done |
| 5 | `saf-ops run-scans` and scans in the template: config, ignore rules, CI calling the runner | done |

## Context

Products already run security scans, but outside SAF. A typical setup is a
weekly CI workflow (ZAP baseline per public host, testssl.sh per host, nmap of
the production VM checked against an allowed-ports list, Trivy on the
production images: strict for the product's own images, informational for
vendor ones) plus a daily Playwright canary against production. Results land
in CI job summaries, artifacts and chat messages.

So the admin, which is meant to answer "is everything OK, and if not, where do
I look?", can't see any of it; agents with an ops token can't either; and new
products get no scans at all, because none of it lives in saflib.

Goal: scans report into the product like everything else does. The admin and
the ops API show the latest result per scan, its findings and its history; the
Overview turns red when a scan fails *or stops reporting*; and every product
gets the scans from the template.

The reporter must not depend on GitHub. CI calls it today; a self-hosted
runner (see the host + remote direction) calls the same command later.

## Design

### Data

`ops_security_scan` in ops-db (singular, JSON columns typed from
`@saflib/ops-objects`, one query per file):

- `id`, `kind` (`zap`, `testssl`, `nmap`, `trivy`, `canary`), `target` (the
  host, image or VM scanned), `status` (`pass`, `warn`, `fail`),
- `findings` (JSON, typed: a list of `{ severity, title, detail?, location?,
  fixable? }`, capped), `summary` (counts by severity),
- `ran_at`, `reported_by` (token id), `commit`/`image_digest` when known,
  `report_url` (link to the full report, if the runner keeps one).

Retention like the other ops tables (e.g. 180 days). Findings can be sensitive
(open ports, unpatched packages), so they're behind the ops API's usual
session-or-token auth and never public.

### API

- `POST /ops/security-scans`: one report per kind and target. Needs a new
  narrow token scope, `ops:report` (can write scan reports, read nothing), so a
  CI secret can't read logs or run SQL.
- `GET /ops/security-scans`: the latest per kind and target, with history on
  request. Audited like the other ops reads (agents only).

Shapes live in `@saflib/ops-objects` and the spec aliases them with `pkg:`
refs, as backups do.

### Reporter CLI

A `saf-ops report-scan` command, in its own package `@saflib/ops-reporter`
(so runners don't install the server), that a runner calls after each tool:

```bash
npm exec saf-ops report-scan -- --kind trivy --target app:sha256... --file trivy.json
```

It parses the tool's output into `findings` and a `status`, then posts it with
`SAF_OPS_TOKEN` (`ops:report`) and `SAF_OPS_URL`. Parsers are pure functions
with fixture tests:

- **Trivy:** vulnerabilities; `fail` on fixable HIGH/CRITICAL (strict targets),
  `warn` otherwise.
- **nmap:** open ports outside the allowed list are `fail`.
- **testssl.sh:** findings at HIGH and above are `fail`, MEDIUM `warn`.
- **ZAP baseline:** alerts by risk, after the product's ignore rules.
- **Canary:** Playwright pass/fail, failed test titles as findings.

### Admin

- **Scans** page in ops-vue (its own sidebar item): the latest result per kind and target
  (status, when, counts), expand for findings, and history.
- **Overview row** "Security scans": green when every scan passed recently,
  yellow on warnings, red on failures.
- **Staleness:** each kind has an expected cadence (weekly scans, daily
  canary). No report within cadence plus a grace period (e.g. 8 days for
  weekly) turns the row red and raises an alert through the existing notifier.
  A scan that silently stops looks exactly like a clean one, so silence is a
  failure.
- The runbook gets a line: check `GET /ops/security-scans` alongside health.

### Template

A `saf-ops run-scans` command (in `ops-reporter`) runs every scan a config
file lists, each tool in its own Docker image (the canary through the
product's Playwright suite with the JSON reporter), and reports each result.
It needs only Node and Docker, so CI calls it today and a self-hosted runner
calls the same command later; the tool calls are injectable, so it's tested
without Docker.

Config is split the way the scans are owned:

- **Product, `security/scans.json`:** public hosts for ZAP (each with its
  ignore-rules file), the compose files whose images Trivy scans, the image
  prefix that marks first-party (strict) images, and whether the canary runs.
- **Platform deploy, `deploy/security/scans.json`:** the VM's address and
  allowed ports (nmap), the hosts testssl checks, and the products on the VM
  to report each result to (URL and the env var holding its `ops:report`
  token).

`base/` gets both files with starter values and the ZAP ignore files, and the
scaffold's CI gets a weekly and a daily workflow that each just call
`run-scans`. Chat notifications go away in favor of the notifier.

## Done when

- A product's weekly scans and daily canary appear on the admin's Scans page within
  minutes of running, and the Overview reflects them.
- Stopping the scans turns the Overview red within the grace period.
- An agent with an ops token can read the latest results.
- A newly created product has the scans and reports them.

## Decisions log

- 2026-11-29: Scans report into the ops API rather than the admin reading CI
  artifacts, so the runner can change (CI today, a self-hosted remote later)
  without touching the product.
- 2026-11-29: A dedicated `ops:report` scope, so the secret given to a runner
  can only write scan reports.
- 2026-11-29 (phase 1): Findings carry an optional `rule` (CVE, ZAP alert id,
  testssl check, test name) so one finding can be followed across runs. The
  API returns findings under `untrusted`, as with alert annotations, and the
  report route is HTML-check exempt. History is its own route
  (`GET /ops/security-scans/history?kind=&target=`) rather than a flag on the
  list. Reports are pruned on arrival (180 days), always keeping each scan's
  latest so a scan that stopped reporting still shows and can read as stale.
  `received_at` is stored beside the runner's `ran_at`; staleness uses
  `ran_at`. Report posts aren't audited (machine ingest, like the
  Alertmanager webhook; `reported_by` records the token); the two reads are.
- 2026-11-29 (phase 2): The reporter is its own package, `@saflib/ops-reporter`
  (bin `saf-ops`), depending only on commander and the ops spec's types, so a
  runner doesn't install the server. nmap and testssl belong to the platform
  deploy: they scan a host, so one scan per VM, reported to each product on
  it; Trivy, ZAP and the canary stay with each product.
- 2026-11-29 (phase 2): Trivy: strict targets fail on a fixable high/critical
  finding and warn on an unfixable one; `--no-strict` (vendor images) only
  warns. nmap: allowed open ports are `info` findings, others `high` and
  `fail`; a host that didn't answer warns. `report-scan` exits 0 once
  reported, whatever the scan found, unless `--exit-on-fail`; it exits 1 when
  it can't report.

- 2026-11-29 (phase 3): Staleness is worked out in the app, not in the alert
  rules: `SECURITY_SCAN_STALE_AFTER_DAYS` (8 for the weekly kinds, 2 for the
  canary) drives the list's `stale` flag, the Overview row and the
  `saf_security_scan_stale` gauge, so the rules only read flags and the
  cadence lives in one place. `stale` is on the latest list only, not on
  history rows. Only scans that have reported once can go stale; a product
  with no reports at all gets a yellow row (in every environment, since every product should be scanned; first it was production only). Knowing which scans
  a product *should* have is phase 4's config. The Overview row is a tile
  provider like backups', so a red row also lands in the attention list.
  Alerts: `SafSecurityScanFailed` (30m) and `SafSecurityScanStale` (1h),
  both warnings. A runner's `report_url` is linked only when it's http(s).
  Library pages have no workflow (`vue/add-view` needs an SPA package), so
  the Security page follows the Dependencies page by hand: a candidate for
  one.

- 2026-11-29 (phase 3 → 4): Phases 4 and 5 swapped: the runner needs the
  ZAP, testssl and canary parsers, or new products would report two of five
  scans. The runner is a `saf-ops run-scans` command rather than a bash
  script: testable with the tools faked, one dependency (Node and Docker),
  and it replaces the per-repo bash and Python helpers (collating, the nmap
  allowlist check, chat posts).

- 2026-11-29 (phase 4): Fixtures are real tool output (ZAP and testssl
  against a local Caddy container, a small Playwright run), scrubbed of local
  paths. ZAP: high and medium alerts fail, low warn, informational pass;
  ZAP's JSON keeps alerts its rules file ignores, so `report-scan` takes the
  same file (`--zap-rules`) and applies it (`IGNORE` drops, `INFO`
  downgrades, `WARN` caps, `FAIL` fails). testssl: critical/high fail,
  medium warn, `OK`/`INFO` dropped, `WARN` (a check it couldn't run) kept as
  info, `FATAL` is an error rather than a clean report; the `<#1>` chain
  position is dropped from `rule`. Canary: a failed test fails, a flaky one
  warns, a run error fails, and a run where nothing ran warns. The
  `drwetter/testssl.sh` image no longer has a `latest` tag, so the runner
  must pin one (`ghcr.io/testssl/testssl.sh:3.2` works).

- 2026-11-29 (phase 5): Tools run from pinned images (ZAP 2.17.1, testssl
  3.2 from ghcr, Trivy 0.70.0, nmap 7.98). Trivy pulls each image with the
  host's docker login and scans it through the Docker socket, so private
  registries need nothing extra. Images come from the compose files with
  `config --images --no-env-resolution`, so the VM-only secrets files needn't
  exist. Each product's token gets its own env var (`SAF_OPS_TOKEN_<PRODUCT>`,
  from `__PRODUCT_NAME__`), so products sharing a repo or a platform don't
  collide. The weekly job runs the platform's config then the product's
  (`--only zap,trivy`); the daily one runs `--only canary`. `base-security`
  depends on `@saflib/ops-reporter` at runtime, like its other tooling. The
  starter ZAP rules ignore only what SAF's own setup causes (hashed-asset
  caching, Vuetify's inline styles, the SPA spider hint). Checked for real:
  all four Docker tools against a local Caddy container in `--dry-run`.

- 2026-11-29 (adoption): Lining up the first product found three gaps,
  fixed in the runner: a Trivy `ignoreFile` (a `.trivyignore` with expiring
  entries), ZAP `OUTOFSCOPE` lines (ZAP's JSON keeps those alerts; dropped
  as ZAP's own summary does, anchored at the URL's start), and Trivy secret
  scanning (`--scanners vuln,secret`; a secret is fixable, and its `Match`
  is never copied into a report).

- 2026-11-30: Scans and Dependencies are their own sidebar items rather than
  tabs under Status: they're core parts of running a product, and Status is
  for catch-all system information. The scans page moved to `/scans`;
  Dependencies keeps `/ops-dependencies`. Each shows a badge from its
  Overview row.

- 2026-11-30: Accepting a risk is an acknowledgement in the admin, not a
  config edit: by rule on one scan, with a note and a revisit date (at most a
  year), by an admin or an `ops:triage` token, audited. For the server to
  recompute a verdict without knowing each tool's rules, every finding that
  affects it carries an `effect` (`fail`/`warn`) set by the reporter, and the
  status is the worst effect; reports keep findings with effects first, so a
  cut-off report still has them (else the reported status stands).
  `effective_status` drives the Overview row, the Scans page and
  `saf_security_scan_failed`; history keeps what reports said. Tool ignore
  files stay for false positives and out-of-scope URLs.
- 2026-11-30: The first production run hit "no space left on device" on a
  stock runner (the app image plus Trivy's Java DB). The workflow now runs
  each tool and config as its own matrix job (its own runner, side by side,
  which is also how the old per-tool workflow looked in Actions), and the
  Trivy jobs free unused toolchains first.

## Open questions

None right now.

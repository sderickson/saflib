# saflib packages that take the standard workflows

> **Living document.** Whoever works on this (human or agent) keeps the
> **Status** section and **Decisions log** current as work lands. If you pick
> this up cold, read Status first, then the survey, then the next open phase.

## Status

- **Phase:** 1 (tooling) and 2 (markers) done on branch `workflows-fit`.
  3 (http layout) needs a decision; 4–6 not started.
- **Last updated:** 2026-11-30
- **Next action:** decide the http library layout (phase 3), then build
  `vue/add-library-page` (phase 4).

| Phase | Description | State |
| ----- | ----------- | ----- |
| 1 | Tooling: `validate`/`preview` from the package, `saf-workflow squash`, add-query stub file | done |
| 2 | WORKFLOW AREA markers in every saflib spec and db package | done |
| 3 | http packages: a layout `express/add-handler` can run in | decision needed |
| 4 | `vue/add-library-page`: pages in library Vue packages | open |
| 5 | Keep it fitting: a check that validates workflows against saflib packages | open |
| 6 | Loose ends: docs/ref for `*-workflows`, `saf-docs` on dev-site-spec, jobs-db drift | open |

## Context

saflib's AGENTS.md says to use workflows for standard changes, but saflib's
own packages were laid out differently from the product template the
workflows target, so framework work got hand-written and only "checked
against" workflows afterwards. The security scans project (#463) hit this in
every layer: one of everything was written by hand in ops-db, ops-spec,
ops-http and ops-vue.

Goal: an agent working in saflib can kick off the same workflows a product
uses, from the package it's changing, and get the conventions for free.
Where a package doesn't fit, either move it to the product layout or teach
the workflow the variant, whichever is less churn.

## How to check a package

From the package directory (Node 26; the workflows CLI's SQLite won't load
under 24):

```bash
npm exec saf-workflow -- validate <workflow> --arg=value   # copy/transform/cd steps against HEAD
npm exec saf-workflow -- preview <workflow> --arg=value    # the file tree it would write
```

Both only run mechanical steps; prompts, commands and `update` steps need a
real run. Until phase 1, `validate` walked from the repo root wherever it was
run, so any "OK" from before then means nothing.

## Survey (after phases 1 and 2)

| Workflow | Packages | Result |
| -------- | -------- | ------ |
| `drizzle/add-query` | every saflib db (8) | OK |
| `drizzle/update-schema` | every saflib db (8) | OK |
| `openapi/route` | every saflib spec (13) | OK (ops-spec groups several operations per routes file; new routes get one file each) |
| `openapi/schema` | every spec (13), ops-objects | OK |
| `sdk/add-query` | audit, errors, backup, analytics sdk | OK |
| `monorepo/add-export` | utils, node, ops-http, jobs-http, audit-http | OK |
| `express/add-handler` | every saflib http | **fails**: `cd ../common` (see phase 3) |
| `vue/add-view` | ops-vue, other library Vue packages | **doesn't apply**: SPA-only (links package, router) |

## Phase 1: tooling (done)

- `validate` walks registered workflows from the shell cwd (plan phase files
  still walk from the repo root).
- `preview`/`validate` put the cwd's `package.json` and `openapi.yaml` in the
  scratch tree before `context()` runs; workflows that read them (add-export
  and many others) threw ENOENT.
- `drizzle/add-query` anchors its templates with `templateRoot` instead of
  copying `types.ts`/`errors.ts`, which created a stub `types.ts` in packages
  without one.
- `saf-workflow squash` folds a finished run's step commits into one. A
  no-commit flag was the original ask, but the engine's retry, revert and
  unexpected-file checks depend on a commit per step.
- Removed dead config: vue's `tsconfig.workflows.json`, vitest globs for
  `tmp/` and the old grpc workflow templates.

## Phase 2: markers (done)

- `route-paths` and `schema-components` areas added to the ten spec packages
  that had neither.
- `schema-exports` marked SORTED in the four dbs that had it unsorted; added
  (empty) to the three that keep their tables inline in `schema.ts` (cron,
  errors, node-log). New tables go in `schemas/`; existing ones stay put.

## Phase 3: http layout (decision needed)

`express/add-handler` assumes the product layout: `handlers/<group>/<op>.ts`,
a group router `handlers/<group>/index.ts` mounting each operation with
`createOperationScopedMiddleware(<operation spec>)`, and `routers.ts` listing
group routers inside WORKFLOW AREAs. Its first step, `cd ../common`, is
unconditional although only the `--upload` path (service/add-store) needs it.

saflib's http packages are all library routers mounted by products, and none
match: ops-http and backup/jobs/cron-http use `routes/` (ops-http: one router,
one `createScopedMiddleware` over the whole spec with an ops-token security
resolver), audit/errors/node-log/node-metrics/analytics-http use `express/`,
dev-site and ory-kratos are flat.

Options:

1. **Move library http packages to the product layout.** `handlers/<group>/`
   plus `routers.ts`, and an `http.ts` exporting the package's router (what
   base's `createBaseRouter` already is). Per-operation middleware would need
   the security resolvers passed through (`createOperationScopedMiddleware`
   takes `securityResolvers`). Churn: ops-http alone is ~25 handlers and
   their tests; do it package by package, ops-http first.
2. **Teach add-handler a library variant.** Detect `routes/` (or a
   `saf.kind`), write `routes/<group>.ts` handlers and register in
   `routes/index.ts` inside a WORKFLOW AREA. Less churn, but a second layout
   to maintain in templates and docs.

Either way: make the `cd ../common` conditional on `--upload` (and teach
preview's `cd` branch to honor `stepSkipIf`; today it calls the input builder
without checking for a skip).

## Phase 4: `vue/add-library-page`

Library Vue packages (ops-vue, jobs-vue, audit-vue, …) share one page layout,
from `vue/init-library`: `pages/<Name>Async.vue` (the public route
component) and `internal/pages/<Name>Page.vue`, `<Name>.loader.ts`,
`<Name>.strings.ts`, `<Name>Page.test.ts`, with strings registered in the
package's `strings.ts`. `vue/add-view` targets SPAs (it writes to a links
package and the SPA router), so there's no workflow for this. Build one with
`workflows/add-workflow` in vue-workflows, templated from a small existing
page (jobs-vue's Jobs page).

## Phase 5: keep it fitting

Markers drift as packages change. Add a check (unit-tests CI) that runs
`validate` for each relevant (workflow, saflib package) pair from the survey
table, so a missing area fails CI instead of the next agent. Today's
coverage is each `*-workflows` package's own tests plus
`product-workflows/smoke-test.sh` (product-init CI), neither of which
touches saflib's own packages.

## Phase 6: loose ends

- `*-workflows` packages have no docs/ref; consider renaming `new-workflows`
  to `workflows` now the old engine is gone (#461).
- `saf-docs generate` in `dev-site/dev-site-spec` rewrites its whole docs/ref
  layout (hundreds of files); the security package's run drops the
  playwright/env pages. Find out why before regenerating either.
- jobs-db: on main, `drizzle-kit generate` produces a migration
  (`job_dedupe_key_live_uidx` → `job_dedupe_key_queued_uidx`). The schema
  changed without one.

## Decisions log

- 2026-11-30: squash after a run rather than a no-commit flag (the engine
  relies on per-step commits).
- 2026-11-30: inline-table dbs get an empty `schema-exports` area rather than
  moving existing tables to `schemas/` (no churn; new tables follow the
  template).

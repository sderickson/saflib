# saflib packages that take the standard workflows

> **Living document.** Whoever works on this (human or agent) keeps the
> **Status** section and **Decisions log** current as work lands. If you pick
> this up cold, read Status first, then the survey, then the next open phase.

## Status

- **Phase:** 1–8 done on branch `workflows-fit`. Phase 6 lists what the
  product needs when it bumps saflib.
- **Last updated:** 2026-12-02
- **Next action:** the product's bump PR (see phase 6).

| Phase | Description | State |
| ----- | ----------- | ----- |
| 1 | Tooling: `validate`/`preview` from the package, add-query stub file | done |
| 2 | WORKFLOW AREA markers in every saflib spec and db package | done |
| 3 | http packages on the product handler layout; `express/add-handler` runs in all eleven | done |
| 4 | `vue/add-library-page`: pages in library Vue packages | done |
| 5 | Keep it fitting: a check that validates workflows against saflib packages | done |
| 6 | Loose ends (see the list) | done |
| 7 | Runs stage each step and commit once | done |
| 8 | Spec routes, handlers and SDK requests mirror each other; non-handler http code in one place | done |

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
| `express/add-handler` | every live saflib http (11) | OK |
| `vue/add-library-page` | every saflib Vue library (6) | OK (dev-site-vue and errors-vue aren't page libraries) |

## Phase 1: tooling (done)

- `validate` walks registered workflows from the shell cwd (plan phase files
  still walk from the repo root).
- `preview`/`validate` put the cwd's `package.json` and `openapi.yaml` in the
  scratch tree before `context()` runs; workflows that read them (add-export
  and many others) threw ENOENT.
- `drizzle/add-query` anchors its templates with `templateRoot` instead of
  copying `types.ts`/`errors.ts`, which created a stub `types.ts` in packages
  without one.
- `saf-workflow squash` folded a finished run's step commits into one;
  replaced in phase 7 by staging, and removed.
- Removed dead config: vue's `tsconfig.workflows.json`, vitest globs for
  `tmp/` and the old grpc workflow templates.

## Phase 2: markers (done)

- `route-paths` and `schema-components` areas added to the ten spec packages
  that had neither.
- `schema-exports` marked SORTED in the four dbs that had it unsorted; added
  (empty) to the three that keep their tables inline in `schema.ts` (cron,
  errors, node-log). New tables go in `schemas/`; existing ones stay put.

## Phase 3: http layout (done)

Decided 2026-11-30: move library http packages to the product layout
(option 1 of two; the other was teaching add-handler a `routes/` variant).
Every live saflib http package now has `handlers/<group>/<operation>.ts`
(one handler per file, a constant), a group router per folder with
add-handler's areas, `routers.ts` with `groupRouterMounts()`, a `mounts`
option on the package's router factory, and `#handlers/*`/`#test/*`
imports. The conventions are written up in
`express/docs/03-routes.md` ("Library http packages").

How each fit:

- **ops-http**: split mechanically (TypeScript-API script, imports pruned)
  from 20 route files into 15 groups. The `ops-token` resolver is per
  router (rate limiters), so `handlers/register-route.ts` delegates to the
  one in `opsServiceStorage`. `test/slim-route-test.ts` mounts one group.
- **workflows/http, dev-site-http, jobs-http, cron-http**: already one
  handler per file on a context store; renamed `routes/` → `handlers/` and
  added areas and `routers.ts`. dev-site-http's workflows router stays
  last, outside the area, since it 404s every `/api` path after it.
- **errors-http, node-metrics-http**: `express/` → `handlers/`, factories
  without arguments became constants.
- **analytics-http, audit-http, ory-kratos-http**: handlers were closures
  over router options; the options moved into a request context the router
  factory sets. audit-http keeps its public `express/*` entry points (the
  product imports them); `POST /audit-logs/seal` is now always mounted and
  404s when sealing isn't set up.
- **node-log-http**: same layout, but no `@saflib/express` at runtime:
  `@saflib/node` depends on it (the log buffer), so that's a cycle. It keeps
  a local `createHandler` and mounts routes without scoped middleware (both
  are public GETs). See phase 6.
- **backup-http**: skipped, then deleted with the other backup packages (phase 6).

Tooling: add-handler's `cd ../common` only runs with `--upload`, preview
honors a skipped `cd`, and the handler template imports the operation spec
inside the workflow area, so adding a handler to an existing group wires it.

## Phase 4: `vue/add-library-page` (done)

Library Vue packages share one page layout: `pages/<Name>Async.vue` (the
public route component) and `internal/pages/<Name>Page.vue`,
`<Name>.loader.ts`, `<Name>.strings.ts`, `<Name>Page.test.ts`, with the
strings registered in the package's `strings.ts`. `vue/add-library-page`
(in vue-workflows, run from the library) copies those from the library stub
(`base/product/lib/__vue-library-name__`, whose templates typecheck and
whose template test passes) and registers the strings. `strings.ts` in the
stub and in all six libraries now keeps its imports and entries in the
`string-imports`/`string-object` areas. The workflow itself was made with
`workflows/add-workflow`.

## Phase 5: keep it fitting (done)

`workflows/cli/saflib-fit.test.ts` (unit-tests CI) runs each
workflow's mechanical steps against every saflib package of the kind it
targets, found by name (`*-db`, `*-spec`, `*-http`, `*-sdk`, `*-vue`,
`*-objects`, plus the `workflows` packages): 63 pairs, about 25s.
Exclusions need a reason. Removing an area from a spec makes it fail.

## Phase 6: loose ends

Done:

- The review page's bundles can carry questions the reviewer answers
  inline (multiple choice with the current state checked, or free-form);
  see dev-site/docs/01-overview.md. This branch's open decisions are now
  questions in its narrative, not in this plan.
- Renamed `new-workflows/` to `workflows/` and `@saflib/new-workflows*` to
  `@saflib/workflows*` (2026-12-01). Identifiers dropped `new` too
  (`workflowsDbManager`, `WorkflowsResponseBody`, ...); the package router is
  `createWorkflowsApiRouter`, since `createWorkflowsRouter` is a group router
  name. The dev site's `NEW_WORKFLOWS_DB_PATH` is now `WORKFLOWS_DB_PATH`
  (`/data/workflows/local.sqlite`, the image's default); the container
  entrypoint moves run history from `/data/new-workflows` on first start.
- jobs-db: migration 0001 was hand-written and journaled without its
  snapshot, so drizzle-kit kept proposing it again. Added the snapshot; no
  new migration (products already have 0001).
- Reference and workflow docs for every `*-workflows` package.
- `saf-docs` on specs: since #460 a glob export into `dist/` (a spec's
  `./operations/*`) expanded to nothing, so regenerating dropped the
  per-operation reference. Fixed; every spec's docs regenerated.
- `saf-docs` on security: the export scan skipped every `env.ts`, not just a
  package's root env module, so `playwright/env.ts` lost its pages. Fixed.
- Deleted the backup packages (`backup-cron`, `backup-http`, `backup-spec`,
  `backup-sdk`, `backup-service-common`), unused since ops-http took over
  backups.
- `@saflib/node-log-service` (made with `monorepo/add-package`) holds the
  dev log buffer, so `@saflib/node` no longer depends on an http package.
- ops-spec has one route file per operation, named like its handler.
- Preview builds each step's context from the run's cwd, as the engine
  does (add-package's `cd` back to the root failed only in preview).

For the product, when it bumps saflib to this branch:

- Run `npm install` at its root (its lockfile still lists the backup
  packages and lacks node-log-service).
- Any product package whose tests import `@testing-library/vue` must declare
  it: backup-sdk was the only saflib package that did, so after that
  install it's no longer hoisted for free.
- Its dev-site compose files: `NEW_WORKFLOWS_DB_PATH` is ignored now (run
  history moves to `/data/workflows` by itself); rename it to
  `WORKFLOWS_DB_PATH: /data/workflows/local.sqlite` or drop it, and update
  the comments that mention `new-workflows/local.sqlite`.
- audit-http's `express/*` entry points moved: `@saflib/audit-http/express/createAuditLogsRouter`
  and `.../createAuditMaintenanceRouter` → `@saflib/audit-http/router`;
  every other `@saflib/audit-http/express/<name>` → `@saflib/audit-http/lib/<name>`.
- `createDevLogsRouter` is imported from `@saflib/express` (a re-export of
  node-log-http's). Import it from `@saflib/node-log-http` instead, then
  remove the re-export; node-log-http can then use `@saflib/express`
  (scoped middleware, its `createHandler`) like the other http packages.

Open decisions:

(None left.)

Workflow snags seen while doing this, not yet fixed:

- `monorepo/add-package` typechecks the new package before it has any
  source, so the step fails (TS18003) until a module is added.
- Running workflows from the product root can't preview into the saflib
  submodule (preview stages files in the superproject's index); run them
  from saflib.
- `openapi/route`'s test step runs `npm test -- no-root-response-bodies`,
  which saflib specs mostly lack (`saf-workflow goto` past it).
- The operationId is derived from the path (`eventsRuns` for
  `routes/runs/events.yaml`), which doesn't always match the
  name the handler group wants.
- `express/add-handler` leaves blank lines in `routers.ts` areas.
- A run's checkpoints are `git add -A`, so a run started on a dirty tree
  stages (and finally commits) unrelated work too. Start runs on a clean
  tree, or have checkpoints stage only the run's own files.

## Phase 7: stage, then commit once (done)

A step's work is staged (`git add -A`) as a checkpoint instead of committed;
`workflow_step.checkpoint_tree` records the tree. Revert restores the index,
so earlier checkpoints survive, and retry and the unexpected-file check
diff trees instead of commits. A root run makes one commit when it finishes
(subject from the plan phase or the workflow and its prompt, then every step
by address); nested runs leave their work staged. In a workspace the index
travels between checkout and clone as commit objects
(`refs/saf-workspace/index*`). `saf-workflow squash` is gone. The dev site's
unexpected-changes link points at the run's commit, and an unfinished run's
"changes so far" diff to its latest checkpoint.

## Phase 8: mirrored layouts (done)

Decided 2026-12-02. Phase 3 moved handlers without lining up their specs
and SDKs, and left audit-http's entry points in `express/`. The rule:

- `spec/routes/<group>/<op>.yaml`, `http/handlers/<group>/<op>.ts` and
  `sdk/requests/<group>/<op>.ts` share group and operation names, so a
  request maps to its route and its handler.
- An http package is mostly handlers. At its root: `index.ts`, `router.ts`
  (the router factories), `routers.ts` (`groupRouterMounts()`), `context.ts`.
  Other code (audit recorder and map, digest tiles, probes) goes in `lib/`;
  `test/` holds test helpers. Written up in `express/docs/03-routes.md`.
- ops-http and dev-site-http carry a lot of non-handler code. They stay as
  they are and should later be split into separate packages rather than
  moved under `lib/`. jobs-http (the job runner) and cron-http (the
  scheduler) are smaller cases of the same; their `src/` became `lib/`.

What changed:

- Specs that grouped operations per file (audit, cron, analytics, errors,
  node-log, node-metrics, ory-kratos, email) now have one file per
  operation, named like the handler; their bundled specs are unchanged.
- errors-http: `csp-violations/post` → `report`; `POST /errors/report` has
  its own handler file (an alias of `record`'s).
- SDKs (analytics, audit, errors): `requests/<group>/<op>.ts`, one file per
  operation with its hook; the analytics and errors SDK barrels are gone.
- audit-http: `router.ts` (both factories) and `lib/` replace `express/`.
  analytics, cron, jobs, ory-kratos and workflows http moved their other
  root files into `lib/` (behind their unchanged `index.ts`).
- workflows-spec models `GET /api/runs/{runId}/events` (made with
  `openapi/route`), like node-log's stream.
- `saflib-fit.test.ts` checks that routes are `routes/<group>/<op>.yaml`,
  that handlers and routes match one to one, and that every SDK request
  has a route.

Left:

- email's `GET /email/sent` handler lives in `email-service/express/`;
  email has no http package yet.

## Decisions log

- 2026-11-30: squash after a run rather than a no-commit flag (the engine
  relies on per-step commits). Superseded 2026-12-02 by staging.
- 2026-12-02: steps stage instead of committing; one commit per root run.
- 2026-12-02: spec routes, handlers and SDK requests mirror each other;
  http packages keep router/context at the root and small helpers in
  `lib/`; big ones (ops-http, dev-site-http) get split into packages later.
- 2026-11-30: inline-table dbs get an empty `schema-exports` area rather than
  moving existing tables to `schemas/` (no churn; new tables follow the
  template).
- 2026-11-30: library http packages move to the product handler layout
  rather than add-handler learning a variant ("go big"); router options go
  in a request context so group routers stay argument-free.

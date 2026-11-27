# Branch review (plan)

Status: **phase 1 built** (first version, being tuned): `/review` on the dev
site, `GET /api/review` and `/api/review/package`, engine in
`dev-site-http/review/`. Commentary (phase 2) next.

Notes from building it:

- One analyzer bump (v12) added full doc comments, untruncated surfaces,
  line ranges, re-export targets, test lines and column definitions.
  Wrapper calls (`queryWrapper(async (…) => …)`) report the wrapped
  function's signature.
- Moves are matched in two passes: identical contract, then same kind and
  name with a changed contract (shown as moved, with what changed). Only
  unambiguous pairs.
- Routes and schemas are read straight from `openapi.yaml` (any route-file
  layout), not from the Checkout's spec inventory.
- Generated reference docs (`docs/ref/`) are listed but left out of line
  totals.
- Timing on this branch (66 packages changed): about 2.7 s cold (parsing
  changed packages at both commits), 30 ms cached; unchanged packages are
  never assembled.

## Goal

Review a large branch (hundreds of files) without reading it file by
file. The dev site lays out what the branch changed, computed from the
code, so it's complete and can't drift: packages, their public
interfaces, their data models, and how capabilities are distributed
across packages. From any item you can go one level deeper, down to the
raw code. Later, the agent that made the changes comments on them
inline, and the reviewer replies, in place of a GitHub-style PR.

The page reads like a PR: what was **added, changed, removed and moved**,
not an inventory of the codebase.

## Levels

1. **Branch:** one row per changed package, plus new and removed
   packages, with counts and a reviewed state. Fits on one screen.
2. **Package, public interface:** what other packages can use, through
   the `package.json` entry points (`exports`, `bin`). Each item shows its
   signature, full doc comment and the tests that exercise it (its
   behaviors).
3. **Package, data model:** tables and columns, and the migrations that
   changed them; spec schemas (request and response shapes). Always
   shown, whether or not they're exported as code.
4. **Package, internals:** every other exported symbol, spec and file:
   today's Checkout views, reached from the package page rather than
   replaced.
5. **Raw code:** the file diff at the line ranges of an item.

Nothing is hidden. Each level is a summary of the one below, with a link
down.

## Branch-level views

- **Summary table** (default sort: size of change): package, kind, public
  symbols +/~/−, data model changes, dependencies +/−, tests +/−, layer
  rule breaks, reviewed.
- **Distribution:**
  - new and removed packages
  - moves (a symbol, table or route that left one package and appeared
    in another)
  - dependency edges added and removed
  - layer rule breaks
- **Since my last review:** the same views, computed between the commit
  of the reviewer's last pass and the current head (phase 3).

## Change items

Every change is an item with a **stable id** built from kind, package and
name, never a file path, so it survives moves and rescans:

| Kind | Id example |
|---|---|
| package | `package:@saflib/rate-limit` |
| export | `export:@saflib/ops-http:runBackup` |
| table / column | `table:@saflib/ops-db:ops_backups`, `column:@saflib/ops-db:ops_backups.source_path` |
| route | `route:@saflib/ops-spec:POST /ops/backups` |
| spec schema | `schema:@saflib/ops-spec:ops-backup` |
| test | `test:@saflib/ops-http:backups/runner.test.ts › runBackup › marks a shrunk table suspicious` |
| dependency | `dep:@saflib/base-http-app→@saflib/analytics-http` |

Each item carries:

- **change:** `added` | `removed` | `changed` | `moved`
- **visibility:** `public` | `internal`; data model items are their own
  section either way
- **before / after:** the reviewable content, e.g. signature, doc comment
  and test names for an export; column definitions for a table
- **fingerprint:** a hash of that content. It decides `changed`, and
  later whether a review mark or a comment still applies.
- **locations:** file and line ranges at both commits, for the raw-code
  level

Matching rules:

- Exports match by package and name. Same name with a different
  signature or doc comment is `changed`; a file move inside a package
  isn't a change at all. (Today the key is package + file + name + kind,
  without the signature, so signature changes are invisible and file
  moves show as a removal plus an addition.)
- A `moved` item is a removed item and an added item with the same kind,
  name and a matching fingerprint (or an exact signature match), in
  different packages.
- The public surface is resolved per package from its entry points by
  following re-exports (`export * from`, `export { x } from`). That uses
  the import facts the scan already stores.

## Performance: keep what the scan already does

Scanning was optimized recently (`9691143a`). The new work must keep
these properties:

- **Parse once per unique file content.** `blob_facts` is keyed by
  content hash and `ANALYZER_VERSION`, and shared across commits. The
  review diff is assembled from those facts and never re-parses files
  whose content didn't change.
- **Skip unchanged packages early.** Compare each package's file content
  hashes between base and head first. A package whose files are all
  identical contributes nothing and is never assembled. Only changed
  packages go through symbol, test and table assembly (the per-package
  path, `assemblePackageSymbols`, rather than the whole-commit one).
- **Bump `ANALYZER_VERSION` at most once.** Re-export targets and
  migration facts may need new parse output. Batch those into one bump,
  since a bump re-parses every file on next scan. Anything that can be
  derived from existing facts plus `package.json` (entry points, public
  surface, fingerprints, moves) is computed at diff time, not stored per
  file.
- **Cache the review diff** per (base commit, head commit, analyzer
  version). It's derived data: rebuildable, never the source of truth.
- **Measure.** Record the time to build the review for this branch
  (about 100 commits and 600 files) before and after, and keep the
  per-package page fast enough to click through.

## Phases

### 1. Review page

- Diff engine:
  - stable ids
  - `changed` and `moved`
  - public-surface resolution
  - data model section (tables, columns, migrations, spec schemas)
  - routes from specs
  - fingerprints and locations
  - unchanged-package skipping and caching (see Performance)
- `GET /api/review?base=…&head=…`: the branch level. Per-package detail
  loads on demand.
- Review page (`/review`): summary table, distribution, package page with
  public interface / data model / internals, raw-code drill-down.
- `main` (or the repo's default branch) is the default base; the
  Compare picker lists it.
- Full doc comments, not first lines.
- Iterate on the page with the reviewer before phase 2.

### 2. Commentary

Stored in the dev-site DB (local to the machine).

- **Comments:**
  - fields: author (`agent` | `human`), kind (explanation, question,
    concern, reply), item id, markdown body, the commit it was written
    at, and the item's fingerprint then
  - threads: replies point at a parent; a thread is open or resolved
  - a comment whose item changed after it was written shows "about an
    earlier version"; one whose item is gone appears under "orphaned"
- **CLI for the agent:** `saf-dev-site review annotate <id> <body>`, plus
  `review notes --open` and `review reply`. It only accepts ids present
  in the current diff, so the commentary can't refer to things the code
  doesn't show.
- **Explanation check:** `saf-dev-site review check` lists items that
  need an agent explanation:
  - removed or changed public exports
  - removed tests
  - new or changed tables and columns
  - dependency changes and layer rule breaks
  - changed response codes and scopes

  The agent explains each one, or says why none is needed.
- **Code comments vs commentary:** why a change was made goes in the
  commentary. What a future reader of the code needs (invariants,
  non-obvious constraints) stays in code and docs, since the commentary
  ends with the branch.

### 3. Review marks and passes

- **Mark:**
  - records the item id, commit, fingerprint and time
  - an item counts as reviewed while its fingerprint still matches, so
    a reviewed item that changes becomes unreviewed
  - packages roll up their items
- **Pass:** records the head commit when the reviewer finishes a session.
  "Since my last review" diffs that commit against the current head, and
  lists threads with new replies.

### 4. Export to a PR

`saf-dev-site review publish`: creates or updates the branch's pull
request description with the report (summary, distribution, per-package
changes with commentary), linking back to the dev site for depth.
Comments made on GitHub aren't synced back (yet).

### 5. More interface kinds

Env vars (`env.schema.json`), CLI commands (`bin`), cron jobs and job
operations, metric and product event names, Vue components and their
props.

## Direction

This replaces the GitHub-style PR for branches too big to read as file
diffs: reviewing, discussing and approving happen on the dev site, and
the PR becomes the merge mechanism plus a published report. Hosting the
dev site somewhere shared (so a reviewer other than the author can use
it) is a later question.

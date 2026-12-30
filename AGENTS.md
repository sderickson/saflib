# Working in saflib

saflib is the SAF framework: libraries (`<feature>/<feature>-<layer>` packages
such as `ops/ops-http`), the product template (`base/`, copied into new
products), and the workflows that scaffold both. Each package's docs are in its
`docs/` folder (`docs/ref` is generated from doc comments; don't edit it by
hand). Principles are in [best-practices.md](./best-practices.md).

## Use workflows for standard changes

Framework work goes everywhere, but it's made of standard pieces: a package, an
export, a query, a route, a page, a library of pages. Each has a workflow that
writes it the way SAF expects; use it even in the middle of a bigger task:

```bash
npm exec saf-workflow list                                # add -- --details for arguments
npm exec saf-workflow -- kickoff <workflow> --arg=value   # from the package it changes
npm exec saf-workflow next                                # after each step
```

Uncommitted changes already in the tree don't block a run: `kickoff` lists
them and leaves them alone (out of the run's commit, and not reverted when a
step is retried). Commit your own work first anyway, so the run's commit is
only the workflow's. Each step's work
is staged as a checkpoint, and the run makes one commit when it finishes,
then runs `npm run verify` on it. If verify fails, fix what it reports and
run `next` again: the fixes are folded into the run's commit and verified,
and the run is done once verify passes.

If a piece you need has no workflow, that's worth noting: it's a candidate for
one.

## Conventions worth knowing

- No barrels: packages export folders by glob (`"./lib/*": "./lib/*.ts"`;
  Vue components keep `.vue`), and code consumers shouldn't import lives
  under `internal/` (reached in the package as `#internal/*`).
- Library pages are translatable: an `i18n.ts`, a `strings.ts` aggregate the
  SPAs register, and `t()` for every string.
- Interface details go in doc comments (they become the reference); written
  docs give guidance and link to `docs/ref`.
- Don't name products that use saflib anywhere in saflib.

## Before calling work done

```bash
npm run verify
```

It runs what CI and land check, scoped to what changed: tsconfig references,
package boundaries, typecheck, the branch review's checks
(`saf-analyze-package --since main`), layout tests when files were added or
moved, the tests the change affects, and changed test files run together in
one worker to catch order-dependent tests. It prints each failure's output
and, where there's a usual one, the fix: missing doc comments, layer
violations, exports nothing else uses. Generated reference docs (`docs/ref`)
aren't checked for being current: the docs site regenerates them when it
publishes (`--docs` regenerates them for changed packages if you want them
now). A Claude Code Stop hook runs it at the
end of each turn, and it records each result on the commit for the review.
`npm run verify -- --full` runs every test suite, as land does.

## Review

When a branch's work is done, write its review narrative: the dev site's
Review page stands in for a PR description. From saflib's root,
`npm run dev-site` serves this checkout at http://localhost:3098 (rebuilding
the image if it changed) and `npm run dev-site:down` stops it. Then:

```bash
npm exec -- saf-dev-site review narrative put narrative.md --url http://localhost:3098
```

Group the commits into a few bundles a reviewer can judge on their own
(`## Feature|Fix|Refactor|Chore: Title`, each with a `Commits:` line), fold
plan and follow-up commits into the bundle they belong to, and write for the
reviewer: why, how it was verified, where to start reading.

Describe things as they are now, and put anything the reviewer should weigh
in on as a question at the end of its bundle (`### Question: ...`, options
as `- [x]`/`- [ ]` with the current state checked, or free-form), not in
the prose or the chat. When the reviewer says they've answered:

```bash
npm exec -- saf-dev-site review questions --open --url http://localhost:3098
```

For each answered one, make the change, check the chosen option (or add a
`Current:` line for a free-form one), update the summary, and put the
narrative again. The reviewer may also comment on a bundle:
`saf-dev-site review comments` prints them; act on each and say what you
did. Once they approve on the Review page, `npm run land` merges the branch
as one commit per bundle. See [dev-site/docs/01-overview.md](./dev-site/docs/01-overview.md).

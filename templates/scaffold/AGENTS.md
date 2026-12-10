# Working in this repo

A SAF product: TypeScript packages in npm workspaces, with the SAF framework in
`saflib/`. Each package's docs are in its `docs/` folder (`docs/ref` is
generated from doc comments; don't edit it by hand).

## Use workflows for standard changes

Most changes have a workflow that writes the code the standard way and walks
through the rest (tests, docs, wiring). Before adding a package, page, query,
route, handler, job, export, schema change or env var, find the one that fits:

```bash
npm exec saf-workflow list                                # add -- --details for arguments
npm exec saf-workflow -- kickoff <workflow> --arg=value   # from the package it changes
npm exec saf-workflow next                                # after each step
```

Use one even in the middle of a bigger task: it's the quickest way to get the
conventions right.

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
Review page (running with the dev stack) stands in for a PR description.

```bash
npm exec -- saf-dev-site review narrative put narrative.md
```

Group the commits into a few bundles a reviewer can judge on their own
(`## Feature|Fix|Refactor|Chore: Title`, each with a `Commits:` line), fold
plan and follow-up commits into the bundle they belong to, and write for the
reviewer: why, how it was verified, where to start reading.

Describe things as they are now, and put anything the reviewer should weigh
in on as a question at the end of its bundle (`### Question: ...`, options
as `- [x]`/`- [ ]` with the current state checked, or free-form), not in
the prose or the chat. When the reviewer says they've answered, read the
answers with `npm exec -- saf-dev-site review questions --open`; for each
answered one, make the change, check the chosen option (or add a
`Current:` line), update the summary, and put the narrative again.

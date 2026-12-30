# Overview

`@saflib/dev-tools` provides development utilities for working across a SAF project.

Use [the package analysis tool](./package-issues.md) to assess technical debt in a package, or everything a branch changed (`saf-analyze-package --since main`).

`saf-verify` (a repo's `npm run verify`) runs what CI and land check on your
machine, scoped to what changed since the branch forked from the repo's
main branch, and prints each failure with its output and usual fix. From a product, it covers
the submodules that have changes; from a submodule checked out inside a
product, it runs from the product. It remembers the last passing state (in
the git dir), so a rerun with nothing changed is instant and tests are
scoped to what changed since: the changed files' tests and their importers',
and all of a package's when its `package.json` or Vitest config changed. A
new version of a dependency, or a change to the root's config, could break
any test, but running them all is left to `--full`. Reference docs aren't kept current by verify
or checked by the review; the docs site generates them when it publishes.
`--docs` regenerates them (`saf-docs generate`) for packages whose code
changed: committed after committed code, staged beside uncommitted code.
`--full` runs every suite, and changed tests shuffled three times rather than
once (land), and `--hook`
runs it as a Claude Code Stop hook: quiet unless something fails, then the
report goes back to the agent (never twice in a row). Results on clean
commits go to `refs/notes/saf-verify`, which the dev site's review shows per
bundle. A root `package.json` lists its layout tests in `safVerify.fit`. The
[CLI reference](./cli/index.md) has the options.

`saf-typecheck` (a repo's `npm run typecheck`) is `vue-tsc -b` in a fraction
of the memory. When little has changed it's a single run. When a lot has, as
in a new clone, it checks a batch of projects per process, so the largest
workspaces stay around 2 GB and an interrupted run goes on where it stopped.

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
and all of a package's when its `package.json` changed. A change to the root
`package.json`, a Vitest or Vite config, or an installed dependency runs
every test. Reference docs aren't kept current by verify
or checked by the review; the docs site generates them when it publishes.
`--docs` regenerates them (`saf-docs generate`) for packages whose code
changed: committed after committed code, staged beside uncommitted code.
`--full` runs every suite (land), and `--hook`
runs it as a Claude Code Stop hook: quiet unless something fails, then the
report goes back to the agent (never twice in a row). Results on clean
commits go to `refs/notes/saf-verify`, which the dev site's review shows per
bundle. A root `package.json` lists its layout tests in `safVerify.fit`. The
[CLI reference](./cli/index.md) has the options.

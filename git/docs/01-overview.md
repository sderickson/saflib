# Overview

Utility library for working with Git, used in dev tooling: typed wrappers that return `{ result }` or `{ error }` (a `GitCommandError`) instead of throwing. Import each module by its path, e.g. `import { log } from "@saflib/git/commits/log"`.

- `commits/`: walking and comparing history without a checkout: `log`, `logPatch`, `mergeBase`, `isAncestor`, `listRenames`, `diffNumstat`, `diffRefs`, and git notes on commits.
- `refs/`: `resolveRef`, `listRefs`, `currentBranch`.
- `objects/`: trees and blobs: `listTree`, `readBlob(s)`, `writeBlob`, `commitTree`, scratch indexes, and tree hashes.
- `working-tree/`: a checkout's state: what changed since a commit, committed or not (`changedFiles`, `addedLines`), whether it's clean, a fingerprint or snapshot of it, submodules and the superproject, ignored and working-tree files, and `repoRootFor`.
- `errors/`: `GitCommandError`.

The [reference](./ref/index.md) has each function.

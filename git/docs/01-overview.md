# Overview

Utility library for working with Git, used in dev tooling: typed wrappers that return `{ result }` or `{ error }` (a `GitCommandError`) instead of throwing.

Most of it is plumbing that reads history without a checkout (`log`, `listTree`, `readBlob`, `diffRefs`, ...). The rest works on a checkout's state: what changed since a commit, committed or not (`changedFiles`, `addedLines`), whether the working tree is clean, a fingerprint or snapshot of it, submodules and the superproject, and git notes. The [reference](./ref/index.md) lists them all.

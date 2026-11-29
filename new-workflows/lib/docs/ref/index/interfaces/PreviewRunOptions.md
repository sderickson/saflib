[**@saflib/new-workflows**](../../index.md)

---

# Interface: PreviewRunOptions

## Properties

### baseHash

> **baseHash**: `string`

Commit to preview against — typically the repo's current HEAD.

---

### cwd

> **cwd**: `string`

The run's own working directory (absolute; may equal `repoRoot` or a subdirectory of it).

---

### repoRoot

> **repoRoot**: `string`

Absolute path to the git repo root (not necessarily `cwd`).

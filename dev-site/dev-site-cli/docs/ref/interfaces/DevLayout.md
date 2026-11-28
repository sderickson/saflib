[**@saflib/dev-site-cli**](../index.md)

---

# Interface: DevLayout

## Properties

### containerSaflibRoot

> **containerSaflibRoot**: `string`

SAFLIB_ROOT inside the container.

---

### devDir

> **devDir**: `string`

Absolute product dev/ directory (e.g. …/my-product/dev).

---

### gitDirMount?

> `optional` **gitDirMount?**: `string`

When set, compose should apply the submodule git-dir overlay.

---

### productRoot

> **productRoot**: `string`

Product scope within the repo (e.g. my-product, base).

---

### repoMount

> **repoMount**: `string`

Host path bind-mounted at /repo in the site container.

---

### saflibRoot

> **saflibRoot**: `string`

saflib root on the host.

---

### worktreeGitCommonDir?

> `optional` **worktreeGitCommonDir?**: `string`

When the repo checkout is a linked git worktree: the main repository's `.git`
directory. The checkout's `.git` file points into it by absolute host path, so
compose mounts it at that same path for git to work inside the site container.

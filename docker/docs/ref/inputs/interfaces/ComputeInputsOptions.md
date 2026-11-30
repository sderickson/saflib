[**@saflib/docker**](../../index.md)

---

# Interface: ComputeInputsOptions

Options for [computeBuildInputs](../functions/computeBuildInputs.md).

## Properties

### builds

> **builds**: [`Build`](../../builds/interfaces/Build.md)[]

All known builds, for resolving upstream references.

---

### contextDir

> **contextDir**: `string`

Docker build context; the monorepo root.

---

### hashCache?

> `optional` **hashCache?**: [`WorkingTreeHashCache`](../type-aliases/WorkingTreeHashCache.md)

Reuse working-tree hashes across builds within one run: the first build
touching a repo hashes every build's sources in it at once (one index
copy + `git add` per repo instead of per build). Only share it while the
working tree isn't changing.

---

### now?

> `optional` **now?**: () => `Date`

The clock [OS\_PATCH\_ARG](../variables/OS_PATCH_ARG.md) is read from.

#### Returns

`Date`

---

### platform?

> `optional` **platform?**: `string`

Target platform, e.g. `linux/amd64`; `native` for the host's.

---

### skipAudit?

> `optional` **skipAudit?**: `boolean`

Skip the (slower) git-invisible context file audit.

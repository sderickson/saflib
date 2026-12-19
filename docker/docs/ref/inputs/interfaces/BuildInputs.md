[**@saflib/docker**](../../index.md)

---

# Interface: BuildInputs

Everything a build's image is made from, and the hash over it that tags the image.

## Properties

### build

> **build**: [`Build`](../../builds/interfaces/Build.md)

---

### dirty

> **dirty**: `boolean`

`true` if any git input has uncommitted changes.

---

### externalImages

> **externalImages**: `string`[]

`FROM` / `COPY --from` image references that are neither a stage in the
same Dockerfile nor a known build. Usually public base images (whose tag
is already covered by the Dockerfile's hash); a local image here means an
upstream build the hash can't see.

---

### gitInvisibleContextFiles

> **gitInvisibleContextFiles**: `string`[]

Files that land in the build context under a git input but are invisible
to git (gitignored, not dockerignored). Changes to these won't change the
input hash.

---

### inputHash

> **inputHash**: `string`

sha256 over the canonical input list.

---

### inputs

> **inputs**: [`BuildInput`](BuildInput.md)[]

---

### osPatchWeek?

> `optional` **osPatchWeek?**: `string`

The ISO week (`2026-W49`, or with an on-demand stamp
`2026-W49+2026-12-02T16:20Z`; see [osPatchValue](../functions/osPatchValue.md)) passed as
[OS\_PATCH\_ARG](../variables/OS_PATCH_ARG.md), when the Dockerfile declares it; also one of
`inputs`, so the image is rebuilt weekly, and when asked.

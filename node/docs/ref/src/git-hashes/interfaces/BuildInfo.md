[**@saflib/node**](../../../index.md)

---

# Interface: BuildInfo

Build metadata written into images by `saf-docker build` (see
`@saflib/docker` `BuildInfo`). Only the fields read here are typed.

## Properties

### buildRef?

> `optional` **buildRef?**: `string`

---

### builtAt?

> `optional` **builtAt?**: `string`

---

### commits?

> `optional` **commits?**: `Partial`\<[`GitHashes`](GitHashes.md)\>

---

### dirty?

> `optional` **dirty?**: `boolean`

---

### image?

> `optional` **image?**: `string`

---

### inputHash?

> `optional` **inputHash?**: `string`

---

### platform?

> `optional` **platform?**: `string`

---

### upstream?

> `optional` **upstream?**: `string`[]

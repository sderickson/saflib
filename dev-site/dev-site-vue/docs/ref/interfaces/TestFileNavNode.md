[**@saflib/dev-site-vue**](../index.md)

---

# Interface: TestFileNavNode

## Properties

### change?

> `optional` **change?**: `"added"` \| `"removed"` \| `"modified"` \| `"moved"`

Present in Checkout compare mode for file (module) nodes.

---

### children

> **children**: `TestFileNavNode`[]

---

### hasCardExports?

> `optional` **hasCardExports?**: `boolean`

Source module has ≥1 function/class/const export (vs types-only).

---

### hasVueComponent?

> `optional` **hasVueComponent?**: `boolean`

This nav leaf is a Vue component bundle (SFC + same-prefix companions).

---

### id

> **id**: `string`

---

### kind

> **kind**: `TestFileNavNodeKind`

---

### label

> **label**: `string`

---

### loadableAsync?

> `optional` **loadableAsync?**: `boolean`

A colocated `*Async.vue` exists for this bundle.

---

### localPath

> **localPath**: `string`

Package-local path. For file nodes this is the **module stem**
(`document-requirements/validate-document-requirements`), not a filename.

---

### movedFrom?

> `optional` **movedFrom?**: `string`

Previous module stem when `change` is `moved`.

---

### presence?

> `optional` **presence?**: `ModulePresence`

Present on file (module) nodes: source-only / test-only / both.

---

### sourceRepoPath?

> `optional` **sourceRepoPath?**: `string`

Repo path to the source file when present.

---

### testRepoPath?

> `optional` **testRepoPath?**: `string`

Repo path to the colocated test file when present.

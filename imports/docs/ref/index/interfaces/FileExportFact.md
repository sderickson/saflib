[**@saflib/imports**](../../index.md)

---

# Interface: FileExportFact

## Properties

### doc?

> `optional` **doc?**: `string` \| `null`

Whole leading JSDoc (analyzer v12+).

---

### docstring

> **docstring**: `string` \| `null`

First prose line of leading JSDoc; null when absent or for bare re-exports.

---

### endLine?

> `optional` **endLine?**: `number`

---

### kind

> **kind**: `ExportKind`

---

### line?

> `optional` **line?**: `number`

1-based declaration lines (analyzer v12+).

---

### name

> **name**: `string`

---

### signature

> **signature**: `string` \| `null`

Syntactic signature; null for re-exports without a local declaration.

---

### surface?

> `optional` **surface?**: `string` \| `null`

Full untruncated contract for change detection (analyzer v12+).

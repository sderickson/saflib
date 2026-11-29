[**@saflib/parser**](../index.md)

---

# Interface: ExportEntry

One exported symbol found by [extractExports](../functions/extractExports.md).

## Properties

### doc?

> `optional` **doc?**: `string` \| `null`

The whole leading JSDoc prose (paragraphs and `@tags`), or `null`.

---

### docstring

> **docstring**: `string` \| `null`

First prose line of the leading JSDoc block, or `null` when absent
(including bare re-exports like `export { a }`).

---

### endLine?

> `optional` **endLine?**: `number`

---

### kind

> **kind**: [`ExportKind`](../type-aliases/ExportKind.md)

---

### line?

> `optional` **line?**: `number`

1-based first and last line of the declaration.

---

### name

> **name**: `string`

---

### signature

> **signature**: `string` \| `null`

Syntactic display signature (no type-checker).
Examples: `(a: number, b: string) => Promise<void>`, `{ name: string }`, `= 1`.
`null` when the local declaration has no useful surface (e.g. `export { a }` re-export).

---

### surface?

> `optional` **surface?**: `string` \| `null`

The full contract, untruncated, for change detection: every interface
member, every enum member, a class's constructor and public members, a
const's full initializer (capped). `null` for bare re-exports.

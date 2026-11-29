[**@saflib/parser**](../index.md)

---

# Interface: DrizzleTableColumn

One column inside a drizzle table definition.

## Properties

### definition?

> `optional` **definition?**: `string`

The column's builder chain, whitespace collapsed (e.g. `text("id").primaryKey()`).

---

### docstring

> **docstring**: `string` \| `null`

First prose line of leading JSDoc on the column property (or a matching
`*Entity` interface property in the same file), or `null` when absent.

---

### propName

> **propName**: `string`

---

### sqlName

> **sqlName**: `string`

---

### typeKind

> **typeKind**: `string`

Builder callee: `text`, `integer`, …

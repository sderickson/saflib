[**@saflib/parser**](../index.md)

---

# Interface: ReExportEntry

One `export … from "…"` found by [extractReExports](../functions/extractReExports.md).

## Properties

### names

> **names**: `object`[] \| `null`

`null` for `export * from`; otherwise exported name → name in the target module.

---

### namespace?

> `optional` **namespace?**: `string`

`export * as ns from`: the namespace name.

---

### specifier

> **specifier**: `string`

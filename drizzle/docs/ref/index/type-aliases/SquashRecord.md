[**@saflib/drizzle**](../../index.md)

---

# Type Alias: SquashRecord

> **SquashRecord** = `object`

One deliberate squash, recorded by `saf-drizzle squash` in `meta/squash.json`.

## Properties

### baseline

> **baseline**: `number`

Journal `when` of the baseline migration the squash produced.

---

### replaces

> **replaces**: `number`[]

Journal `when`s of the migrations the baseline replaced.

---

### squashedAt?

> `optional` **squashedAt?**: `string`

ISO time the squash was made.

[**@saflib/review**](../../../index.md)

---

# Interface: ReviewItem

## Properties

### after

> **after**: [`ReviewItemSide`](ReviewItemSide.md) \| `null`

---

### before

> **before**: [`ReviewItemSide`](ReviewItemSide.md) \| `null`

---

### behaviors?

> `optional` **behaviors?**: [`ReviewBehavior`](ReviewBehavior.md)[]

Exports: the tests that cover it at either side.

---

### change

> **change**: [`ReviewChange`](../type-aliases/ReviewChange.md)

---

### changed

> **changed**: `string`[]

For `changed`: which parts (`contract`, `doc`, `visibility`, `location`).

---

### commits?

> `optional` **commits?**: `string`[]

Hashes of the branch commits that changed it, oldest first.

---

### covers?

> `optional` **covers?**: `string`

Tests and generated reference pages: the symbol they're about (shown inside it).

---

### doc\_findings?

> `optional` **doc\_findings?**: `string`[]

Public symbols: where its docs fall short (no doc comment; docs mention it but weren't updated).

---

### doc\_mentions?

> `optional` **doc\_mentions?**: `string`[]

Symbols: changed written docs that mention it (their passages show inside it).

---

### id

> **id**: `string`

Stable across commits: kind, package and name (see the plan).

---

### kind

> **kind**: [`ReviewItemKind`](../type-aliases/ReviewItemKind.md)

---

### moved\_from?

> `optional` **moved\_from?**: `string`

---

### moved\_to?

> `optional` **moved\_to?**: `string`

---

### name

> **name**: `string`

---

### package\_name

> **package\_name**: `string`

---

### parent?

> `optional` **parent?**: `string`

Columns: the table's item id; a component's props: the component's.

---

### section

> **section**: [`ReviewSection`](../type-aliases/ReviewSection.md)

---

### used\_by?

> `optional` **used\_by?**: `object`

Exports at head: where it's used (pages, API handlers, jobs, CLI), and whether base reaches it.

#### entries

> **entries**: `object`[]

#### external

> **external**: `number`

Non-test files in other packages that import it directly (0: only its own package uses it).

#### files

> **files**: `number`

#### in\_base

> **in\_base**: `boolean`

#### package\_used\_by\_base

> **package\_used\_by\_base**: `boolean`

Whether base depends on this package at all (else the package, not each export, is unused).

#### unused\_outside

> **unused\_outside**: `boolean`

Public, but nothing outside its package imports it (see unusedOutside in build-review).

---

### violation?

> `optional` **violation?**: `string`

Dependencies: the layer rule it breaks at head.

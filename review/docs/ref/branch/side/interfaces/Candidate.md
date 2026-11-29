[**@saflib/review**](../../../index.md)

---

# Interface: Candidate

## Properties

### fallback

> **fallback**: `string`

Matching key with the file, for names that repeat in the package.

---

### kind

> **kind**: [`ReviewItemKind`](../../types/type-aliases/ReviewItemKind.md)

---

### name

> **name**: `string`

---

### origin?

> `optional` **origin?**: `object`

Exports: declared file and name, to attach tests.

#### file

> **file**: `string`

#### name

> **name**: `string`

---

### parent?

> `optional` **parent?**: `string`

---

### primary

> **primary**: `string`

Matching key without the file; unique keys match first.

---

### section

> **section**: [`ReviewSection`](../../types/type-aliases/ReviewSection.md)

---

### side

> **side**: [`ReviewItemSide`](../../types/interfaces/ReviewItemSide.md)

---

### subject?

> `optional` **subject?**: `object`

Tests: the export they cover.

#### file

> **file**: `string`

#### name

> **name**: `string`

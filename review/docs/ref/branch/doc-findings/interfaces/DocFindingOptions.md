[**@saflib/review**](../../../index.md)

---

# Interface: DocFindingOptions

## Properties

### commitOrder?

> `optional` **commitOrder?**: `Map`\<`string`, `number`\>

Branch commit → position (oldest first), and subjects for messages.

---

### commitSubject?

> `optional` **commitSubject?**: `Map`\<`string`, `string`\>

---

### isNewPackage?

> `optional` **isNewPackage?**: `boolean`

---

### isRemoved?

> `optional` **isRemoved?**: `boolean`

Removed in the branch: nothing at head to document.

---

### isTemplate?

> `optional` **isTemplate?**: `boolean`

A template package (the product template, copied into new products): it
doesn't carry a generated reference, so only doc comments are checked.

---

### shared?

> `optional` **shared?**: `object`

Shared docs outside the package (its feature's `docs/`): head texts, and which changed.

#### changed

> **changed**: `Set`\<`string`\>

#### docs

> **docs**: [`Candidate`](../../side/interfaces/Candidate.md)[]

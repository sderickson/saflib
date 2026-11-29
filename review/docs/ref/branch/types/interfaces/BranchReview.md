[**@saflib/review**](../../../index.md)

---

# Interface: BranchReview

## Properties

### analyzer\_version

> **analyzer\_version**: `string`

---

### base

> **base**: [`ReviewRef`](ReviewRef.md)

---

### built\_ms

> **built\_ms**: `number`

---

### commits

> **commits**: [`ReviewCommit`](ReviewCommit.md)[]

The branch's commits, oldest first.

---

### distribution

> **distribution**: `object`

Cross-package view: moves and dependency edges.

#### dependencies

> **dependencies**: [`ReviewItem`](ReviewItem.md)[]

#### moves

> **moves**: [`ReviewItem`](ReviewItem.md)[]

#### packages\_added

> **packages\_added**: `string`[]

#### packages\_removed

> **packages\_removed**: `string`[]

---

### head

> **head**: [`ReviewRef`](ReviewRef.md)

---

### packages

> **packages**: [`ReviewPackage`](ReviewPackage.md)[]

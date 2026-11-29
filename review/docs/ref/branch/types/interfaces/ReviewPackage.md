[**@saflib/review**](../../../index.md)

---

# Interface: ReviewPackage

## Properties

### change

> **change**: `"added"` \| `"removed"` \| `"changed"`

---

### counts

> **counts**: `Record`\<`"interface"` \| `"data_model"` \| `"docs"` \| `"internals"` \| `"behaviors"` \| `"dependencies"`, [`ReviewChangeCounts`](ReviewChangeCounts.md)\>

---

### description

> **description**: `string` \| `null`

---

### directory

> **directory**: `string`

Repo-relative directory at head (base when removed).

---

### doc\_findings

> **doc\_findings**: `string`[]

Package-level doc gaps (reference missing or stale, written docs).

---

### files

> **files**: `object`

#### added\_lines

> **added\_lines**: `number`

#### changed

> **changed**: `number`

#### removed\_lines

> **removed\_lines**: `number`

---

### kind

> **kind**: `string`

---

### package\_name

> **package\_name**: `string`

---

### symbol\_doc\_findings

> **symbol\_doc\_findings**: `number`

Public symbols with doc findings (see ReviewItem.doc_findings).

---

### used\_by\_base

> **used\_by\_base**: `boolean` \| `null`

Packages outside the template: whether base depends on it (directly or through others). Null for base's own.

---

### violations

> **violations**: `number`

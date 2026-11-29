[**@saflib/review**](../../../index.md)

---

# Interface: ReviewItemSide

One side (base or head) of an item.

## Properties

### body

> **body**: `string` \| `null`

The full contract compared for changes: surface, YAML, SQL, definition.

---

### doc

> **doc**: `string` \| `null`

---

### end\_line

> **end\_line**: `number` \| `null`

---

### entry\_points

> **entry\_points**: `string`[]

Package entry points (`.`, `./queries/*`) that expose it; empty when internal.

---

### file\_path

> **file\_path**: `string` \| `null`

---

### fingerprint

> **fingerprint**: `string`

---

### kind

> **kind**: `string` \| `null`

Export kind (`function`, `interface`, …) or other subtype.

---

### line

> **line**: `number` \| `null`

---

### title

> **title**: `string` \| `null`

Short display: a signature, `POST /path`, a column definition.

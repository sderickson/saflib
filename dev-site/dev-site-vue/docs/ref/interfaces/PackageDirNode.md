[**@saflib/dev-site-vue**](../index.md)

---

# Interface: PackageDirNode

## Properties

### change?

> `optional` **change?**: `"added"` \| `"removed"` \| `"modified"` \| `"moved"`

Present in Checkout compare mode for package nodes.

---

### children

> **children**: `PackageDirNode`[]

---

### debt\_count?

> `optional` **debt\_count?**: `number`

---

### directory?

> `optional` **directory?**: `string`

---

### id

> **id**: `string`

---

### issue\_counts\_by\_kind?

> `optional` **issue\_counts\_by\_kind?**: `IssueCountsByKind`

---

### kind

> **kind**: `PackageDirNodeKind`

---

### label

> **label**: `string`

---

### package\_name?

> `optional` **package\_name?**: `string`

Present when kind === "package".

---

### packageKind?

> `optional` **packageKind?**: [`PackageKind`](../type-aliases/PackageKind.md)

---

### packageSize?

> `optional` **packageSize?**: [`PackageSizeTier`](../type-aliases/PackageSizeTier.md)

---

### source\_lines?

> `optional` **source\_lines?**: `number`

---

### test\_lines?

> `optional` **test\_lines?**: `number`

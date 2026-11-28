[**@saflib/dev-site-http**](../../index.md)

---

# Interface: CommitPackageDetail

## Properties

### commit\_hash

> **commit\_hash**: `string`

---

### db\_inventory?

> `optional` **db\_inventory?**: `PackageDbInventory`

---

### directory

> **directory**: `string`

---

### exports

> **exports**: `object`[]

#### docstring

> **docstring**: `string` \| `null`

#### file\_path

> **file\_path**: `string`

#### kind

> **kind**: `string`

#### name

> **name**: `string`

#### package\_name

> **package\_name**: `string`

#### signature

> **signature**: `string` \| `null`

#### used\_by

> **used\_by**: `ApiUsedBy`[]

---

### layout\_issues?

> `optional` **layout\_issues?**: `ApiPackageIssue`[]

Working-tree package-layout and oversized-file findings (cheap; package-local).
Full dead-code workdir scans belong in `saf-dev-site issues --workdir` / a
dedicated Issues fetch — not on every Spec package load.

---

### package\_name

> **package\_name**: `string`

---

### prod\_lines

> **prod\_lines**: `number`

---

### public\_export\_file\_paths?

> `optional` **public\_export\_file\_paths?**: `string`[]

Files targeted by live `package.json` `exports`. Spec Issues skips these
for dead-code (SPA `main.ts` / `test-app.ts` are public API).

---

### source\_files

> **source\_files**: `number`

---

### source\_lines

> **source\_lines**: `number`

---

### spec\_inventory?

> `optional` **spec\_inventory?**: `PackageSpecInventory`

---

### test\_cases

> **test\_cases**: `object`[]

#### file\_path

> **file\_path**: `string`

#### full\_name

> **full\_name**: `string`

#### package\_name

> **package\_name**: `string`

#### subject\_confidence?

> `optional` **subject\_confidence?**: `"adjacent"` \| `"package"`

#### subject\_docstring?

> `optional` **subject\_docstring?**: `string` \| `null`

#### subject\_file\_path?

> `optional` **subject\_file\_path?**: `string`

#### subject\_name?

> `optional` **subject\_name?**: `string`

#### subject\_signature?

> `optional` **subject\_signature?**: `string` \| `null`

---

### test\_files

> **test\_files**: `number`

---

### test\_lines

> **test\_lines**: `number`

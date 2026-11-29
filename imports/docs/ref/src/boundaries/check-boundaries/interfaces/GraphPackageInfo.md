[**@saflib/imports**](../../../../index.md)

---

# Interface: GraphPackageInfo

## Properties

### core

> **core**: `boolean`

---

### dependencies

> **dependencies**: `string`[]

Declared runtime (`dependencies`/peer/optional) and dev dependencies.

---

### devDependencies

> **devDependencies**: `string`[]

---

### feature

> **feature**: `string`

---

### kind?

> `optional` **kind?**: `string`

---

### name

> **name**: `string`

---

### productRoot?

> `optional` **productRoot?**: `string`

Absolute product root; undefined outside a product.

---

### relDir

> **relDir**: `string`

Repo-relative directory.

---

### sourceFileLines

> **sourceFileLines**: `Record`\<`string`, `number`\>

Runtime source files (package-relative path → lines).

---

### sourceFiles

> **sourceFiles**: `number`

Runtime (non-test, non-tooling) source files and lines.

---

### sourceLines

> **sourceLines**: `number`

---

### testFiles

> **testFiles**: `number`

Test/tooling source files and lines.

---

### testLines

> **testLines**: `number`

[**@saflib/docker**](../../index.md)

---

# Interface: RunManifestPublishOptions

## Extends

- `BuildSelection`

## Properties

### composeFiles?

> `optional` **composeFiles?**: `string`[]

Every build whose image a service in these compose files uses.

#### Inherited from

`BuildSelection.composeFiles`

---

### cwd?

> `optional` **cwd?**: `string`

Resolves relative `dirs` / `composeFiles` (default: process cwd).

#### Inherited from

`BuildSelection.cwd`

---

### dirs?

> `optional` **dirs?**: `string`[]

Every build under these directories.

#### Inherited from

`BuildSelection.dirs`

---

### dryRun?

> `optional` **dryRun?**: `boolean`

---

### identifiers?

> `optional` **identifiers?**: `string`[]

Build refs or package names.

#### Inherited from

`BuildSelection.identifiers`

---

### platform?

> `optional` **platform?**: `string`

Comma-separated platforms whose images to combine, e.g. `amd64,arm64`.

---

### registry?

> `optional` **registry?**: `string`

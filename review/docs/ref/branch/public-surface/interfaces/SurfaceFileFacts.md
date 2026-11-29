[**@saflib/review**](../../../index.md)

---

# Interface: SurfaceFileFacts

A package's public surface: the symbols other packages can import through
its `package.json` entry points, found by following re-exports from each
entry file. Pure: works from the per-file facts the scan already stores.

## Properties

### exports

> **exports**: `object`[]

Declared exports (re-export pointers excluded by the caller or here).

#### name

> **name**: `string`

#### signature

> **signature**: `string` \| `null`

---

### reExports?

> `optional` **reExports?**: `object`[]

#### names

> **names**: `object`[] \| `null`

#### namespace?

> `optional` **namespace?**: `string`

#### specifier

> **specifier**: `string`

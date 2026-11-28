[**@saflib/ops-http**](../../index.md)

---

# Interface: DependencyManifest

## Properties

### lockfileHash

> **lockfileHash**: `string`

sha256 of the lockfile (and OS packages): a new value means a new set of packages.

---

### nodeVersion

> **nodeVersion**: `string`

---

### osPackages?

> `optional` **osPackages?**: `OsPackage`[]

The image's OS source packages (Debian), checked against OSV too.

---

### osRelease?

> `optional` **osRelease?**: [`OsRelease`](OsRelease.md) \| `null`

The container's OS release (null when not running on Linux, e.g. tests).

---

### packages

> **packages**: `InstalledPackage`[]

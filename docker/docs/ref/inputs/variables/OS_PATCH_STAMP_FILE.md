[**@saflib/docker**](../../index.md)

---

# Variable: OS\_PATCH\_STAMP\_FILE

> `const` **OS\_PATCH\_STAMP\_FILE**: `".saf-os-patch"` = `".saf-os-patch"`

The file at the context root (the monorepo root, committed) that requests
OS security fixes now instead of next week: `saf-docker os-patch` writes
the current UTC time to it.

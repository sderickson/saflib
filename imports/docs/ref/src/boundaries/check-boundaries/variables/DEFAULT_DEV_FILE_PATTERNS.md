[**@saflib/imports**](../../../../index.md)

---

# Variable: DEFAULT\_DEV\_FILE\_PATTERNS

> `const` **DEFAULT\_DEV\_FILE\_PATTERNS**: readonly `RegExp`[]

Files that only run in tests or tooling. Their workspace imports may be
satisfied by `devDependencies`, and they are left out of the runtime graph.

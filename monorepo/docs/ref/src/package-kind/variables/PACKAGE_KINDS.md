[**@saflib/monorepo**](../../../index.md)

---

# Variable: PACKAGE\_KINDS

> `const` **PACKAGE\_KINDS**: readonly \[`"app"`, `"http-app"`, `"http"`, `"http-common"`, `"domain"`, `"integration"`, `"db"`, `"spec"`, `"objects"`, `"spa"`, `"vue"`, `"sdk"`, `"sdk-common"`, `"lib"`, `"test"`, `"other"`\]

Product package kinds for inventory / layout.

Prefer an explicit `package.json` `saf.kind`. Otherwise infer from a unique
identifier dependency (`@saflib/drizzle` → db, and so on). Mixing drizzle /
express / openapi in one package is a layout error — those layers should
stay in separate packages.

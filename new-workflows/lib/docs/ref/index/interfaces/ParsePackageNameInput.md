[**@saflib/new-workflows**](../../index.md)

---

# Interface: ParsePackageNameInput

Mechanical port of `workflows/core/steps/copy/templating.ts`'s
`getPackageName`/`parsePackageName`/`parsePath`/`makeLineReplace` — pure
functions with no XState coupling, shared by every real (code-defined)
workflow that scaffolds into an existing package (`drizzle/add-query`,
`express/add-handler`, `openapi/add-route`, `sdk/add-*`, `vue/add-view`,
...). No behavior changes from the original.

## Properties

### requiredSuffix?

> `optional` **requiredSuffix?**: `string` \| `string`[]

Required suffix (e.g. "-db") to enforce on the package name.

---

### silentError?

> `optional` **silentError?**: `boolean`

Skip the suffix check (e.g. for checklist/example generation).

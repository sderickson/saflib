[**@saflib/base-admin-spa**](../../index.md)

---

# Variable: adminSections

> `const` **adminSections**: `object`

The admin's sections (Analytics, and the System ones): each is one sidebar item whose pages are its
tabs. Pages keep their own paths, so links to them still work.

## Type Declaration

### analytics

> **analytics**: `object`

#### analytics.path

> **path**: `string`

#### analytics.tabs

> **tabs**: `object`[]

#### analytics.title

> **title**: `string`

### issues

> **issues**: `object`

#### issues.path

> **path**: `string`

#### issues.tabs

> **tabs**: `object`[]

#### issues.title

> **title**: `string`

### jobs

> **jobs**: `object`

#### jobs.path

> **path**: `string`

#### jobs.tabs

> **tabs**: `object`[]

#### jobs.title

> **title**: `string`

### logs

> **logs**: `object`

#### logs.path

> **path**: `string`

#### logs.tabs

> **tabs**: (\{ `component`: `DefineComponent`; `label`: `string`; `path`: `string`; `props?`: `undefined`; \} \| \{ `component`: `DefineComponent`; `label`: `string`; `path`: `string`; `props`: \{ `sealEnabled`: `boolean`; \}; \})[]

#### logs.title

> **title**: `string`

### metrics

> **metrics**: `object`

#### metrics.path

> **path**: `string`

#### metrics.tabs

> **tabs**: `object`[]

#### metrics.title

> **title**: `string`

### status

> **status**: `object`

#### status.path

> **path**: `string`

#### status.tabs

> **tabs**: (\{ `component`: `DefineComponent`; `label`: `string`; `path`: `string`; `props?`: `undefined`; \} \| \{ `component`: `DefineComponent`; `label`: `string`; `path`: `string`; `props`: \{ `links?`: `undefined`; `repos`: `BuildRepoUrls`; \}; \} \| \{ `component`: `DefineComponent`; `label`: `string`; `path`: `string`; `props`: \{ `links`: \{ `alerts`: `string`; `audit`: `string`; `issues`: `string`; `jobs`: `string`; `logs`: `string`; `metrics`: `string`; \}; `repos?`: `undefined`; \}; \})[]

#### status.title

> **title**: `string`

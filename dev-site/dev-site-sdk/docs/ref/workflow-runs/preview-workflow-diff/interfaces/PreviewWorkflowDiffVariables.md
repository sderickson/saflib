[**@saflib/dev-site-sdk**](../../../index.md)

---

# Interface: PreviewWorkflowDiffVariables

## Properties

### baseRunIds?

> `optional` **baseRunIds?**: `string`[]

Other run ids, earliest first — see `previewWorkflowDiff`'s doc comment (dev-site-http).

---

### cwd?

> `optional` **cwd?**: `string`

Defaults server-side to the repo root, same as a real run's would.

---

### id

> **id**: `string`

A registered workflow's id, or a plan file's path.

---

### input?

> `optional` **input?**: `Record`\<`string`, `unknown`\>

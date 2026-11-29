[**@saflib/new-workflows**](../../index.md)

---

# Interface: WorkflowWorkspaceConfig

## Properties

### hostRoot

> **hostRoot**: `string`

The user's checkout, e.g. `/repo`. Run rows keep paths under it.

---

### installCommand?

> `optional` **installCommand?**: `string`[]

Installs dependencies in the clone; run when any `package-lock.json`
changed since the last install. Default `["npm", "ci"]`; `[]` disables.

---

### root

> **root**: `string`

Where the workspace clone lives, e.g. `/workspace/repo`.

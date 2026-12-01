[**@saflib/new-workflows-http**](../index.md)

---

# Interface: NewWorkflowsHttpContext

## Properties

### dbKey

> **dbKey**: `symbol`

---

### defaultCwd

> **defaultCwd**: `string`

Default cwd for new runs (e.g. dev-site's repo checkout root) — a request body's `cwd` overrides it.

---

### plansRoot?

> `optional` **plansRoot?**: `string`

Folder plans (saved config-defined workflows) are read from/written to, e.g. `<repo>/<product>/plans`. Unset hosts get a clear error from the plans routes, not a crash.

---

### registry

> **registry**: `WorkflowDefinition`\<`any`, `any`\>[]

Registered code workflows. No registry-building tool exists yet (Phase 2's note) — the host passes a hand-written array.

---

### workspace?

> `optional` **workspace?**: `WorkflowWorkspaceConfig`

When set, advances and direct agent messages run in this workspace clone (see the lib's `workspace.ts`).

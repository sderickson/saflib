[**@saflib/service-workflows**](../index.md)

---

# Variable: ServiceAddStoreWorkflowDefinition

> `const` **ServiceAddStoreWorkflowDefinition**: `WorkflowDefinition`\<`ServiceAddStoreInput`, `ServiceAddStoreWorkflowContext`\>

Ported from `service/workflows/add-store.ts` — same templates, same
prompts, same step order, running on the new sqlite-backed engine
instead of XState.

The old `context()` special-cased `input.runMode === "checklist"` to
append `-common` to `cwd` for checklist-only example generation — the
new engine's `context()` doesn't receive a `mode`/`runMode` at all
(only `{input, cwd}`), so that branch has no equivalent here and was
dropped; the `cwd` must already end with `common` for a real run.

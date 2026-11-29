[**@saflib/new-workflows**](../../index.md)

---

# Interface: AdvanceRunOptions

## Properties

### extraPrompt?

> `optional` **extraPrompt?**: `string`

See `WorkflowContext.extraPrompt`. Ignored when `skip` is set (nothing gets prompted).

---

### revert?

> `optional` **revert?**: `boolean`

Discard uncommitted changes in the run's repo (see
`revertUncommittedChanges`) before (re-)running the current step —
for retrying a just-failed step from a clean slate instead of on top
of whatever it left behind.

---

### skip?

> `optional` **skip?**: `boolean`

Skip the current step entirely instead of running it: commits
whatever's currently dirty (if anything) and advances past it, same
as a successful run of it.

---

### workspace?

> `optional` **workspace?**: [`WorkflowWorkspaceConfig`](WorkflowWorkspaceConfig.md)

Run the step in this workspace clone instead of in place (see
`workspace.ts`). Pass it only for root advances; nested `call-workflow`
advances run inside the root's sync.

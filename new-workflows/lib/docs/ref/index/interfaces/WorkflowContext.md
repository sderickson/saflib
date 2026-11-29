[**@saflib/new-workflows**](../../index.md)

---

# Interface: WorkflowContext

Context passed to every step function. Assembled by `advanceRun` from the
persisted `workflow_run` row plus the workflow definition's own `context()`.

## Properties

### agentConfig?

> `optional` **agentConfig?**: `object`

#### cli

> **cli**: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`

##### Description

Agent CLI adapter to use. `mock-agent` is test-only (no subprocess).

##### Example

```ts
cursor-agent
@enum {string}
```

#### sessionId?

> `optional` **sessionId?**: `string`

##### Description

Session id returned by the agent CLI's first turn, passed back on subsequent turns (e.g. `--resume`) so multi-turn steps share context.

##### Example

```ts
a1b2c3d4;
```

---

### copiedFiles

> **copiedFiles**: `Record`\<`string`, `string`\>

Absolute paths of files copied so far in this run, keyed by template file id.

---

### cwd

> **cwd**: `string`

---

### dbKey

> **dbKey**: `symbol`

The db key for this run's connection. Internal — used by
`call-workflow` to create/advance a child run; ordinary step authors
shouldn't need direct db access (use `log` to communicate instead).

---

### expectedFiles?

> `optional` **expectedFiles?**: `string`[]

The run's declared scope: every step's `expectedFiles`, relative to
`originalWorkingDirectory`. Empty when no step declares any.

---

### extraPrompt?

> `optional` **extraPrompt?**: `string`

User-supplied extra guidance for _this_ advance call only (e.g. "use
ignorePlural, the table really is singular already"), given alongside
a retry after a failed step. `update`/`prompt` steps prepend it to
whatever prompt they'd otherwise send the agent. Not persisted —
scoped to one `advanceRun` call, same as `skip`/`revert`.

---

### isResume

> **isResume**: `boolean`

True when a prior attempt already ran this exact step index (the
caller is resuming after `awaiting_prompt`/`awaiting_user`/`error`,
e.g. via the CLI's `next`). In `print` mode this is what tells
`prompt`/`update` "the external agent says it's done" rather than
"emit the prompt for the first time".

---

### log

> **log**: (`chunk`) => `void`

Emits one chunk onto this step's output stream.

#### Parameters

| Parameter | Type                      |
| --------- | ------------------------- |
| `chunk`   | [`LogChunk`](LogChunk.md) |

#### Returns

`void`

---

### mode

> **mode**: `"dry"` \| `"script"` \| `"print"` \| `"run"` \| `"checklist"`

---

### originalWorkingDirectory

> **originalWorkingDirectory**: `string`

---

### runId

> **runId**: `string`

---

### skipTodos?

> `optional` **skipTodos?**: `boolean`

---

### stepIndex

> **stepIndex**: `number`

Index of the step currently executing. Internal — used by
`call-workflow` (`steps/call-workflow.ts`) to key its child run
lookup; ordinary step authors don't need it.

---

### workflowId

> **workflowId**: `string`

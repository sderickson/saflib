[**@saflib/workflows-db**](../../index.md)

---

# Interface: WorkflowRunEntity

## Properties

### agent\_config

> **agent\_config**: \{ `cli`: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`; `sessionId?`: `string`; \} \| `null`

#### Union Members

##### Type Literal

\{ `cli`: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`; `sessionId?`: `string`; \}

##### cli

> **cli**: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`

###### Description

Agent CLI adapter to use. `mock-agent` is test-only (no subprocess).

###### Example

```ts
cursor-agent
@enum {string}
```

##### sessionId?

> `optional` **sessionId?**: `string`

###### Description

Session id returned by the agent CLI's first turn, passed back on subsequent turns (e.g. `--resume`) so multi-turn steps share context.

###### Example

```ts
a1b2c3d4;
```

---

`null`

---

### base\_commit\_hash

> **base\_commit\_hash**: `string` \| `null`

The repo's `HEAD` commit hash at the moment this run was created, if
`cwd` resolved inside a git repo (best-effort — null otherwise, e.g. a
scratch/non-git cwd in tests). Bookends a run: the preview feature
diffs from here forward hypothetically; a "reflection" of what a run
actually did can diff from here to whatever `HEAD` is once it's done,
the same way, as long as nothing else committed to the repo meanwhile.

---

### completion\_hash

> **completion\_hash**: `string` \| `null`

The repo's `HEAD` commit hash at the moment this run first reached
`done`, if `cwd` resolved inside a git repo — captured once, right
then, not re-derived later (unlike a live `HEAD` lookup, this doesn't
drift as unrelated later work lands). Paired with `base_commit_hash`,
this is the run's "reflection": what it actually changed, isolated
from anything that happened before or after it. Null until the run is
done (or forever, for one that fails/never finishes).

---

### created\_at

> **created\_at**: `Date`

---

### current\_step\_index

> **current\_step\_index**: `number`

---

### cwd

> **cwd**: `string`

---

### id

> **id**: `string`

---

### input

> **input**: `Record`\<`string`, `unknown`\>

---

### logs\_pruned\_at

> **logs\_pruned\_at**: `Date` \| `null`

When `pruneHistoryWorkflowRun` deleted this run's logs (and raw agent
output) for age. The run, its steps, and its agent turns stay; null
while the logs are still there.

---

### mode

> **mode**: `"dry"` \| `"script"` \| `"print"` \| `"run"` \| `"checklist"`

---

### parent\_run\_id

> **parent\_run\_id**: `string` \| `null`

Set when this run was spawned by a `call-workflow` step in another run.

---

### parent\_step\_index

> **parent\_step\_index**: `number` \| `null`

---

### skip\_todos

> **skip\_todos**: `boolean`

---

### status

> **status**: `"pending"` \| `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"` \| `"done"` \| `"failed"`

---

### updated\_at

> **updated\_at**: `Date`

---

### workflow\_ref

> **workflow\_ref**: `string`

A code workflow's `defineWorkflow` id, or a `workflow_config` row id.

---

### workflow\_source

> **workflow\_source**: `"config"` \| `"code"`

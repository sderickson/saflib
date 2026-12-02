[**@saflib/workflows-db**](../../index.md)

---

# Interface: WorkflowStepEntity

## Properties

### checkpoint\_tree

> **checkpoint\_tree**: `string` \| `null`

The index's tree after this step staged its changes: its checkpoint.
Null when the step changed nothing (most command steps), failed, or
predates staging.

---

### commit\_hash

> **commit\_hash**: `string` \| `null`

The commit holding this step's changes, from when each step committed.
Steps now stage instead (see `checkpoint_tree`), so this is null for
new runs; their changes are in the run's one commit (`completion_hash`).

---

### error

> **error**: `string` \| `null`

---

### finished\_at

> **finished\_at**: `Date` \| `null`

---

### id

> **id**: `string`

---

### kind

> **kind**: `string`

---

### label

> **label**: `string` \| `null`

Human-readable summary of what this step did, e.g. `npm run
typecheck` or `update: schema` — same text as its commit message
label. Null until the step finishes, or if its input never resolved.

---

### result

> **result**: `Record`\<`string`, `unknown`\> \| `null`

---

### run\_id

> **run\_id**: `string`

---

### started\_at

> **started\_at**: `Date`

---

### status

> **status**: `"success"` \| `"error"` \| `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"`

---

### step\_index

> **step\_index**: `number`

---

### unexpected\_files

> **unexpected\_files**: `string`[] \| `null`

Files this step changed outside its run's declared scope,
relative to the repo root. Null when the run declares no scope, or the
step changed nothing outside it.

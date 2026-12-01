[**@saflib/workflows-db**](../../index.md)

---

# Interface: WorkflowStepEntity

## Properties

### commit\_hash

> **commit\_hash**: `string` \| `null`

The commit holding this step's changes. Null when the step changed
nothing (most command steps), failed, or predates this column.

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

Files this step's commit changed outside its run's declared scope,
relative to the repo root. Null when the run declares no scope, or the
step committed nothing outside it.

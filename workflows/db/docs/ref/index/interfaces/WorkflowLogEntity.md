[**@saflib/workflows-db**](../../index.md)

---

# Interface: WorkflowLogEntity

## Properties

### channel

> **channel**: `"terminal"` \| `"agent"` \| `"tool"` \| `"agent-input"`

---

### content

> **content**: `string`

---

### created\_at

> **created\_at**: `Date`

---

### id

> **id**: `string`

---

### level

> **level**: `"error"` \| `"info"` \| `"warn"`

---

### run\_id

> **run\_id**: `string`

---

### source\_run\_id

> **source\_run\_id**: `string` \| `null`

The run/step that actually produced this line. Logs are filed under
the _root_ run being advanced (`run_id`/`step_index`, what the UI
lists by), so a nested `call-workflow` child's output lands under its
parent's step — these say which child run and child step it came
from. Null on rows written before these columns existed.

---

### source\_step\_index

> **source\_step\_index**: `number` \| `null`

---

### step\_index

> **step\_index**: `number` \| `null`

[**@saflib/workflows-db**](../../index.md)

---

# Interface: WorkflowAgentTurnEntity

One agent CLI invocation (`runAgentTurn`) — written for every turn,
including TODO-retry turns inside one `update` step and freeform
messages. The audit trail for "why was this run slow / expensive" and
"were sessions actually reused": logs only hold what the agent _said_,
this holds what each turn _cost_.

Timestamps are millisecond-precision (unlike `workflow_step`'s
second-precision ones) so short turns still get meaningful durations.
Metric columns are null when the CLI doesn't report them (cursor-agent,
mock-agent) or the turn died before reporting a result.

## Properties

### api\_duration\_ms

> **api\_duration\_ms**: `number` \| `null`

Time spent waiting on the model API, as reported by the CLI.

---

### cache\_creation\_input\_tokens

> **cache\_creation\_input\_tokens**: `number` \| `null`

---

### cache\_read\_input\_tokens

> **cache\_read\_input\_tokens**: `number` \| `null`

---

### cli

> **cli**: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`

---

### cost\_usd

> **cost\_usd**: `number` \| `null`

---

### error

> **error**: `string` \| `null`

---

### finished\_at

> **finished\_at**: `Date`

---

### id

> **id**: `string`

---

### input\_tokens

> **input\_tokens**: `number` \| `null`

---

### model

> **model**: `string` \| `null`

---

### num\_turns

> **num\_turns**: `number` \| `null`

Model round-trips within this one CLI invocation.

---

### output\_tokens

> **output\_tokens**: `number` \| `null`

---

### prompt\_chars

> **prompt\_chars**: `number`

---

### result\_subtype

> **result\_subtype**: `string` \| `null`

CLI-reported result subtype, e.g. `success`, `error_max_turns`.

---

### resumed\_session\_id

> **resumed\_session\_id**: `string` \| `null`

Session id passed to `--resume`, or null for a fresh session.

---

### run\_id

> **run\_id**: `string`

The run whose step invoked the agent — a nested child's own id, not its root's.

---

### session\_id

> **session\_id**: `string` \| `null`

Session id the CLI reported for this turn.

---

### session\_run\_id

> **session\_run\_id**: `string`

The root run that owns the agent session this turn used (see `runAgentTurn`).

---

### started\_at

> **started\_at**: `Date`

---

### status

> **status**: `"success"` \| `"error"` \| `"cancelled"`

---

### step\_index

> **step\_index**: `number` \| `null`

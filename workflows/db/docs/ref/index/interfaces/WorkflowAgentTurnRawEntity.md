[**@saflib/workflows-db**](../../index.md)

---

# Interface: WorkflowAgentTurnRawEntity

The agent CLI's raw stdout for one `workflow_agent_turn`, exactly as
printed (NDJSON for both claude and cursor). Kept for debugging the
adapters' parsing — cursor's `stream-json` shape isn't documented.
Capped per turn: it keeps the first and last chunk of output, and
`omitted_chars` counts what was cut from the middle.

Its own table so turn listings don't drag megabytes of output along.

## Properties

### created\_at

> **created\_at**: `Date`

---

### omitted\_chars

> **omitted\_chars**: `number`

Characters cut from the middle of `output` to fit the cap; 0 when complete.

---

### output

> **output**: `string`

---

### turn\_id

> **turn\_id**: `string`

`workflow_agent_turn.id`.
